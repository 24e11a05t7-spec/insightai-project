import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  History,
  LayoutDashboard,
  Home,
  Sun,
  Moon,
  Table as TableIcon,
  AlertCircle,
} from 'lucide-react';
import { motion } from 'motion/react';

// Components
import ChatAssistant from './components/ChatAssistant';
import DashboardView from './components/DashboardView';
import EmptyState from './components/EmptyState';
import HistorySidebar from './components/HistorySidebar';
import LoadingIndicator from './components/LoadingIndicator';
import SchemaModal from './components/SchemaModal';

// Services
import { fetchGlobalKPIs, fetchSchema, executeQuery } from './services/api';
import { analyseQuery, buildDashboard, runDeepDive } from './services/analyticsEngine';

// Hooks
import { useTheme } from './hooks/useTheme';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';

// Types & utils
import type {
  DashboardData,
  GlobalKPIs,
  HistoryEntry,
  ChatMessage,
  SchemaColumn,
  ViewMode,
} from './types';
import { cn } from './utils';

export default function App() {
  // Query & loading state
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Data state
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [rawData, setRawData] = useState<Record<string, unknown>[]>([]);
  const [globalKpis, setGlobalKpis] = useState<GlobalKPIs | null>(null);
  const [schemaData, setSchemaData] = useState<SchemaColumn[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [isDeepDiving, setIsDeepDiving] = useState(false);

  // UI state
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [showHistory, setShowHistory] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Theme and voice hooks
  const { theme, toggle: toggleTheme } = useTheme('dark');
  const { isListening, toggle: toggleListening } = useSpeechRecognition((transcript) => {
    setQuery(transcript);
  });

  // Load initial data from the backend
  useEffect(() => {
    const init = async () => {
      try {
        const [kpis, schema] = await Promise.all([fetchGlobalKPIs(), fetchSchema()]);
        setGlobalKpis(kpis);
        setSchemaData(schema);
      } catch (err) {
        console.error('Failed to load initial data:', err);
      }
    };
    init();
  }, []);

  const resetView = () => {
    setDashboard(null);
    setRawData([]);
    setChatMessages([]);
    setFollowUps([]);
    setQuery('');
    setError(null);
  };

  /**
   * Main query handler. Validates the user's question, executes SQL against
   * the backend, and builds a dashboard config via the analytics engine.
   */
  const handleQuery = async (e?: React.FormEvent, presetQuery?: string) => {
    e?.preventDefault();

    const userQuery = presetQuery ?? query.trim();
    if (!userQuery || isLoading) return;

    setQuery('');
    setChatMessages((prev) => [...prev, { role: 'user', content: userQuery }]);
    setIsLoading(true);
    setLoadingStep(1);
    setError(null);
    setDashboard(null);

    try {
      // Step 1 — Fetch current schema (schema might change between sessions)
      const schema = await fetchSchema();

      // Step 2 — Validate question and generate SQL
      setLoadingStep(2);
      const analysis = await analyseQuery(userQuery, schema, chatMessages);

      if (analysis.status === 'invalid') {
        throw new Error(analysis.message ?? 'This dataset does not contain the requested information.');
      }

      if (analysis.status === 'clarify') {
        setChatMessages((prev) => [...prev, { role: 'assistant', content: analysis.message }]);
        return;
      }

      const sql = analysis.sql?.replace(/```sql|```/g, '').trim();
      if (!sql) throw new Error('Failed to generate a data query.');

      // Step 3 — Run query against SQLite via the API
      setLoadingStep(3);
      const results = await executeQuery(sql);
      setRawData(results);

      if (results.length === 0) {
        throw new Error(
          "The query returned no results. Try asking about 'claims settlement ratio', 'total claims paid', or comparing specific insurers."
        );
      }

      // Step 4 — Generate dashboard config
      setLoadingStep(4);
      const dashboardConfig = await buildDashboard(userQuery, results);

      const finalDashboard: DashboardData = {
        ...dashboardConfig,
        sql,
        confidence: analysis.confidence ?? 85,
        userQuestion: userQuery,
      };

      setDashboard(finalDashboard);
      setFollowUps(dashboardConfig.followUps ?? []);
      setHistory((prev) =>
        [{ query: userQuery, dashboard: finalDashboard, rawData: results }, ...prev].slice(0, 10)
      );
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: dashboardConfig.insight ?? 'Dashboard generated.' },
      ]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      const userFriendlyMessage = resolveErrorMessage(message);

      setError(userFriendlyMessage);
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${userFriendlyMessage}` },
      ]);
    } finally {
      setIsLoading(false);
      setLoadingStep(0);
    }
  };

  /**
   * Runs a deep-dive analysis on the current dashboard using web-grounded AI.
   */
  const handleDeepDive = async () => {
    if (!dashboard || isDeepDiving) return;
    setIsDeepDiving(true);

    try {
      const deepDiveText = await runDeepDive(
        dashboard.title,
        dashboard.insights,
        rawData
      );
      setDashboard((prev) => (prev ? { ...prev, deepDive: deepDiveText } : null));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      const userMsg = message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
        ? 'The AI service is at capacity. Please try again in a moment.'
        : 'Deep dive analysis failed. Please try again.';

      setChatMessages((prev) => [...prev, { role: 'assistant', content: `⚠️ ${userMsg}` }]);
    } finally {
      setIsDeepDiving(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark text-main font-sans selection:bg-brand-primary/30">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-border-dark bg-bg-dark/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 rounded-lg hover:bg-hover-bg text-muted transition-colors"
            aria-label="Toggle history"
          >
            <History size={20} />
          </button>

          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-primary/20">
            ✦
          </div>

          <h1 className="text-xl font-extrabold tracking-tight font-display">
            Insight<span className="text-brand-primary">AI</span>
          </h1>

          <button
            onClick={resetView}
            className="ml-2 p-2 rounded-lg hover:bg-hover-bg text-muted hover:text-brand-primary transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
            title="Return to home"
          >
            <Home size={16} />
            <span className="hidden sm:inline">Home</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* View toggle (only relevant when a dashboard is loaded) */}
          <div className="flex items-center bg-surface-dark border border-border-dark rounded-lg p-1 mr-4">
            <button
              onClick={() => setViewMode('dashboard')}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                viewMode === 'dashboard'
                  ? 'bg-brand-primary/10 text-brand-primary'
                  : 'text-muted hover:text-main'
              )}
            >
              <LayoutDashboard size={14} />
              Dashboard
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                viewMode === 'table'
                  ? 'bg-brand-primary/10 text-brand-primary'
                  : 'text-muted hover:text-main'
              )}
            >
              <TableIcon size={14} />
              Table
            </button>
          </div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg transition-all bg-surface-dark border border-border-dark text-muted hover:text-main"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)] overflow-hidden relative">
        {/* Schema modal */}
        <AnimatePresence>
          {showSchema && schemaData.length > 0 && (
            <SchemaModal schema={schemaData} onClose={() => setShowSchema(false)} />
          )}
        </AnimatePresence>

        {/* History sidebar */}
        <AnimatePresence>
          {showHistory && (
            <HistorySidebar
              history={history}
              onSelect={(entry) => {
                setDashboard(entry.dashboard);
                setRawData(entry.rawData);
              }}
              onClose={() => setShowHistory(false)}
            />
          )}
        </AnimatePresence>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto custom-scrollbar px-6 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Empty / hero state */}
            {!dashboard && !isLoading && !error && (
              <EmptyState
                globalKpis={globalKpis}
                onQuerySelect={(q) => handleQuery(undefined, q)}
              />
            )}

            {/* Loading state */}
            {isLoading && <LoadingIndicator currentStep={loadingStep} />}

            {/* Error state */}
            {error && !isLoading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 rounded-3xl bg-rose-500/5 border border-rose-500/20 text-center max-w-xl mx-auto my-20"
              >
                <AlertCircle size={48} className="text-rose-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Analysis Failed</h3>
                <p className="text-muted mb-6">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="px-6 py-2 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors"
                >
                  Try Again
                </button>
              </motion.div>
            )}

            {/* Dashboard */}
            {dashboard && !isLoading && (
              <DashboardView
                dashboard={dashboard}
                rawData={rawData}
                theme={theme}
                viewMode={viewMode}
                isDeepDiving={isDeepDiving}
                followUps={followUps}
                onDeepDive={handleDeepDive}
                onClear={() => { setDashboard(null); setRawData([]); setFollowUps([]); }}
                onFollowUp={(q) => handleQuery(undefined, q)}
              />
            )}
          </div>
        </main>

        {/* Chat assistant panel */}
        <ChatAssistant
          messages={chatMessages}
          query={query}
          isLoading={isLoading}
          isListening={isListening}
          onQueryChange={setQuery}
          onSubmit={handleQuery}
          onToggleListening={toggleListening}
          onNewSearch={resetView}
          onSuggestionClick={(q) => handleQuery(undefined, q)}
        />
      </div>
    </div>
  );
}

/**
 * Maps internal error messages to user-friendly copy.
 */
function resolveErrorMessage(message: string): string {
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return 'Rate limit reached — the app is automatically retrying. If it keeps failing, wait 60 seconds and try again. This is normal on the free API tier.';
  }
  if (message.includes('no results') || message.includes('not find data')) {
    return "No data found for that query. Try asking about 'claims settlement ratio' or compare specific insurers like 'LIC' and 'HDFC Life'.";
  }
  if (message.includes('GEMINI_API_KEY')) {
    return 'API key is not configured. Please set GEMINI_API_KEY in your .env file.';
  }
  return message || 'An error occurred while processing your request.';
}
