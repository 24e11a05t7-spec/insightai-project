import type { GlobalKPIs, SchemaColumn } from '../types';

const BASE = '';

/**
 * Fetches the schema of the loaded dataset from the backend.
 */
export async function fetchSchema(): Promise<SchemaColumn[]> {
  const res = await fetch(`${BASE}/api/schema`);
  if (!res.ok) throw new Error('Failed to fetch data schema');
  const json = await res.json();
  return json.schema as SchemaColumn[];
}

/**
 * Fetches pre-aggregated global KPI stats from the backend.
 */
export async function fetchGlobalKPIs(): Promise<GlobalKPIs> {
  const res = await fetch(`${BASE}/api/kpis`);
  if (!res.ok) throw new Error('Failed to fetch KPI data');
  return res.json() as Promise<GlobalKPIs>;
}

/**
 * Executes a SQL query against the in-memory SQLite database.
 * Returns the result rows as plain objects.
 */
export async function executeQuery(
  sql: string
): Promise<Record<string, unknown>[]> {
  const res = await fetch(`${BASE}/api/exec-sql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? 'Failed to execute query');
  }

  const json = await res.json();
  return json.data as Record<string, unknown>[];
}
