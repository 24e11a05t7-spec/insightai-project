// Core data types for the InsightAI application

export interface SchemaColumn {
  name: string;
  type: string;
  description: string;
}

export interface GlobalKPIs {
  total_paid: number;
  total_rejected: number;
  avg_settlement_ratio: number;
  top_insurer: string;
}

export interface KPICard {
  label: string;
  value: string;
  trend?: 'up' | 'down';
  change?: string;
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
}

export type ChartType = 'bar' | 'line' | 'pie' | 'doughnut';
export type ChartSize = 'col-4' | 'col-6' | 'col-8' | 'col-12';

export interface ChartDefinition {
  type: ChartType;
  title: string;
  subtitle?: string;
  size?: ChartSize;
  labels: string[];
  datasets: ChartDataset[];
  insight?: string;
}

export interface DashboardData {
  title: string;
  insight: string;
  insights: string[];
  kpis: KPICard[];
  charts: ChartDefinition[];
  sql: string;
  confidence: number;
  deepDive?: string;
  userQuestion?: string;
  followUps?: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface HistoryEntry {
  query: string;
  dashboard: DashboardData;
  rawData: Record<string, unknown>[];
}

export type Theme = 'dark' | 'light';
export type ViewMode = 'dashboard' | 'table';

// Response shapes from the Gemini API (internal use in services)
export interface QueryAnalysis {
  status: 'valid' | 'clarify' | 'invalid';
  message: string;
  confidence: number;
  sql: string | null;
}

export interface DashboardConfig {
  title: string;
  insight: string;
  insights: string[];
  kpis: KPICard[];
  charts: ChartDefinition[];
  followUps: string[];
}
