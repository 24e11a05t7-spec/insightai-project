import { GoogleGenAI } from '@google/genai';
import type {
  SchemaColumn,
  ChatMessage,
  QueryAnalysis,
  DashboardConfig,
} from '../types';
import { withRetry } from '../utils';

const MODEL_FAST = 'gemini-2.0-flash';
const MODEL_PRO = 'gemini-2.0-flash';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY ?? '';
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set. Please add it to your .env file.'
    );
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Validates the user's question against the dataset schema and generates
 * the corresponding SQL query when the question is answerable.
 *
 * Returns a QueryAnalysis with status:
 * - "valid"   → SQL is ready, proceed to execution
 * - "clarify" → Ask the user for more information
 * - "invalid" → The question is not answerable from this dataset
 */
export async function analyseQuery(
  userQuestion: string,
  schema: SchemaColumn[],
  conversationHistory: ChatMessage[]
): Promise<QueryAnalysis> {
  const client = getClient();

  const prompt = `
You are a data analyst and SQL expert. Analyse the user's question: "${userQuestion}"

Dataset schema (SQLite table 'claims'):
${JSON.stringify(schema)}

Recent conversation context:
${JSON.stringify(conversationHistory.slice(-4))}

Step 1 — Decide if the query is:
  - valid: answerable from the dataset
  - clarify: needs more information from the user
  - invalid: cannot be answered from this dataset

Step 2 — If valid, generate a SQLite SQL query.

Rules for SQL:
- Only use columns that exist in the schema above.
- Year references → use the "year" column.
- Amounts end in "_amt"; counts end in "_no".
- Always use CAST() when performing arithmetic on text columns.
- Do not use LIMIT unless the user explicitly asks for top N results.

Respond with a JSON object only — no markdown, no extra text:
{
  "status": "valid" | "clarify" | "invalid",
  "message": "A helpful explanation, clarification question, or error message",
  "confidence": <integer 0-100>,
  "sql": "<the SQL query if valid, otherwise null>"
}
`.trim();

  const result = await withRetry(() =>
    client.models.generateContent({
      model: MODEL_FAST,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
      },
    })
  );

  return JSON.parse(result.text ?? '{}') as QueryAnalysis;
}

/**
 * Generates a full dashboard configuration (charts, KPIs, insights) from
 * query results and the original user question.
 */
export async function buildDashboard(
  userQuestion: string,
  queryResults: Record<string, unknown>[]
): Promise<DashboardConfig & { followUps: string[] }> {
  const client = getClient();

  const prompt = `
You are a data visualisation expert. Based on the user's question and data, design a dashboard.

User Question: "${userQuestion}"
Data (first 20 rows): ${JSON.stringify(queryResults.slice(0, 20))}

Chart selection rules:
- Time/trend queries (year, month) → "line"
- Category comparisons → "bar"
- Distribution / parts-of-whole → "pie" or "doughnut"

Respond with a JSON object only — no markdown, no extra text:
{
  "title": "<dashboard title>",
  "insight": "<one-sentence summary>",
  "insights": ["<insight 1>", "<insight 2>", "<insight 3>"],
  "kpis": [
    { "label": "<label>", "value": "<formatted value>", "trend": "up|down", "change": "<percentage string>" }
  ],
  "charts": [
    {
      "type": "bar|line|pie|doughnut",
      "title": "<title>",
      "subtitle": "<subtitle>",
      "size": "col-6|col-12|col-4",
      "labels": ["<label1>"],
      "datasets": [{ "label": "<series name>", "data": [<number>] }],
      "insight": "<chart-specific insight>"
    }
  ],
  "followUps": ["<follow-up question 1>", "<follow-up question 2>", "<follow-up question 3>"]
}
`.trim();

  const result = await withRetry(() =>
    client.models.generateContent({
      model: MODEL_FAST,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
      },
    })
  );

  return JSON.parse(result.text ?? '{}');
}

/**
 * Performs an in-depth analysis of dashboard data, optionally augmented by
 * web search results for external market context.
 *
 * Falls back to the fast model if the pro model is unavailable.
 */
export async function runDeepDive(
  dashboardTitle: string,
  insights: string[],
  sampleData: Record<string, unknown>[]
): Promise<string> {
  const client = getClient();

  const prompt = `
Perform a deep-dive analysis on the following insurance claims data:

Dashboard: ${dashboardTitle}
Key Insights: ${JSON.stringify(insights)}
Data Sample: ${JSON.stringify(sampleData.slice(0, 10))}

Use web search to find relevant context about the Indian insurance market and regulatory environment for the years in the data.

Explain WHY the observed trends are happening — consider regulatory changes, economic factors, major events (e.g. the COVID-19 pandemic), and industry dynamics.

Format your response in Markdown with these sections:
## Market Context
## Root Cause Analysis
## Strategic Recommendations
`.trim();

  const tryGenerate = (model: string) =>
    withRetry(() =>
      client.models.generateContent({
        model,
        contents: [{ parts: [{ text: prompt }] }],
        config: { tools: [{ googleSearch: {} }] },
      })
    );

  try {
    const result = await tryGenerate(MODEL_PRO);
    return result.text ?? '';
  } catch {
    // Fall back to the faster model if pro is unavailable or rate-limited
    const result = await tryGenerate(MODEL_FAST);
    return result.text ?? '';
  }
}
