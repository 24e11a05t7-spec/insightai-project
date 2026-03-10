import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

// In-memory SQLite database — loaded fresh on each server start
const db = new Database(':memory:');

/**
 * Loads the CSV file at the project root into a SQLite table called "claims".
 * All columns are stored as TEXT to avoid casting issues from CSV parsing.
 * Numeric operations use CAST() in queries.
 */
async function loadData(): Promise<void> {
  const csvPath = path.resolve(process.cwd(), 'claims_data.csv');

  if (!fs.existsSync(csvPath)) {
    console.warn(`⚠  CSV not found at ${csvPath}. API will return empty results.`);
    return;
  }

  const raw = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    cast: true,
  });

  if (records.length === 0) {
    console.warn('⚠  CSV file is empty. No data loaded.');
    return;
  }

  const columns = Object.keys(records[0]);
  const createSql = `CREATE TABLE claims (${columns.map((c) => `"${c}" TEXT`).join(', ')})`;
  db.prepare(createSql).run();

  const insertSql = `INSERT INTO claims (${columns.map((c) => `"${c}"`).join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
  const insert = db.prepare(insertSql);

  for (const row of records) {
    insert.run(Object.values(row));
  }

  console.log(`✓  Loaded ${records.length} rows into SQLite`);
}

// Column descriptions used to help the AI generate accurate queries
const COLUMN_DESCRIPTIONS: Record<string, string> = {
  life_insurer: 'Name of the insurance company (e.g., LIC, ABSL, Aegon)',
  year: 'Financial year (e.g., 2021-22)',
  claims_pending_start_no: 'Number of claims pending at the start of the year',
  claims_pending_start_amt: 'Amount of claims pending at the start of the year (in Crores)',
  claims_intimated_no: 'Number of new claims intimated during the year',
  claims_intimated_amt: 'Amount of new claims intimated during the year (in Crores)',
  total_claims_no: 'Total number of claims (pending + intimated)',
  total_claims_amt: 'Total amount of claims (pending + intimated, in Crores)',
  claims_paid_no: 'Number of claims successfully paid',
  claims_paid_amt: 'Total amount of claims paid (in Crores)',
  claims_repudiated_no: 'Number of claims repudiated (denied/rejected)',
  claims_repudiated_amt: 'Amount of claims repudiated (in Crores)',
  claims_rejected_no: 'Number of claims rejected',
  claims_rejected_amt: 'Amount of claims rejected (in Crores)',
  claims_unclaimed_no: 'Number of claims that remain unclaimed',
  claims_unclaimed_amt: 'Amount of unclaimed claims (in Crores)',
  claims_pending_end_no: 'Number of claims pending at the end of the year',
  claims_pending_end_amt: 'Amount of claims pending at the end of the year (in Crores)',
  claims_paid_ratio_no: 'Ratio of claims paid by number (0 to 1)',
  claims_paid_ratio_amt: 'Ratio of claims paid by amount (0 to 1)',
  category: 'Category of claims (e.g., Individual Death Claims)',
};

app.use(express.json());

// Returns the schema of the claims table with human-readable descriptions
app.get('/api/schema', (_req, res) => {
  try {
    const columns = db.prepare('PRAGMA table_info(claims)').all() as Array<{
      name: string;
      type: string;
    }>;

    const schema = columns.map((col) => ({
      name: col.name,
      type: col.type,
      description: COLUMN_DESCRIPTIONS[col.name] ?? '',
    }));

    res.json({ schema });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// Returns pre-aggregated global KPIs for the landing page overview cards
app.get('/api/kpis', (_req, res) => {
  try {
    const stats = db
      .prepare(
        `SELECT
          SUM(CAST(claims_paid_amt AS REAL))                                          AS total_paid,
          SUM(CAST(claims_rejected_no AS INTEGER) + CAST(claims_repudiated_no AS INTEGER)) AS total_rejected,
          AVG(CAST(claims_paid_ratio_no AS REAL))                                     AS avg_settlement_ratio,
          (SELECT life_insurer FROM claims ORDER BY CAST(claims_paid_ratio_no AS REAL) DESC LIMIT 1) AS top_insurer
        FROM claims`
      )
      .get();

    res.json(stats);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// Executes an arbitrary read-only SQL query against the in-memory database.
// The AI service sends queries here after generating them from user questions.
app.post('/api/exec-sql', (req, res) => {
  const { sql } = req.body as { sql: string };

  if (!sql) {
    return res.status(400).json({ error: 'Missing "sql" field in request body.' });
  }

  // Prevent write operations — this endpoint is read-only
  const normalised = sql.trim().toUpperCase();
  if (
    normalised.startsWith('INSERT') ||
    normalised.startsWith('UPDATE') ||
    normalised.startsWith('DELETE') ||
    normalised.startsWith('DROP') ||
    normalised.startsWith('ALTER')
  ) {
    return res.status(403).json({ error: 'Write operations are not permitted.' });
  }

  try {
    const rows = db.prepare(sql).all();
    return res.json({ data: rows });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Query execution failed';
    return res.status(400).json({ error: message });
  }
});

async function start(): Promise<void> {
  await loadData();

  if (process.env.NODE_ENV !== 'production') {
    // Development: proxy requests through the Vite dev server for HMR
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve the pre-built static assets
    app.use(express.static('dist'));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✓  Server running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
