import { useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  Zap,
  Activity,
  AlertCircle,
  HelpCircle,
  LayoutDashboard,
  ArrowRight,
  FileText,
  FileImage,
  FileJson,
  Globe,
  Info,
} from 'lucide-react';
import Markdown from 'react-markdown';
import ChartRenderer from './ChartRenderer';
import KPICard from './KPICard';
import type { DashboardData, Theme, ViewMode } from '../types';
import { cn } from '../utils';
import { exportToPNG, exportToPDF, exportToCSV } from '../services/exportService';
import { useOutsideClick } from '../hooks/useOutsideClick';
import { useState } from 'react';

interface Props {
  dashboard: DashboardData;
  rawData: Record<string, unknown>[];
  theme: Theme;
  viewMode: ViewMode;
  isDeepDiving: boolean;
  followUps: string[];
  onDeepDive: () => void;
  onClear: () => void;
  onFollowUp: (question: string) => void;
}

/**
 * Renders the full dashboard view including KPIs, charts, insights, deep-dive
 * analysis, and the data table. Also handles all export actions.
 */
export default function DashboardView({
  dashboard,
  rawData,
  theme,
  viewMode,
  isDeepDiving,
  followUps,
  onDeepDive,
  onClear,
  onFollowUp,
}: Props) {
  const dashboardRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useOutsideClick(exportMenuRef, () => setShowExportMenu(false));

  const handleExport = async (type: 'png' | 'pdf' | 'csv') => {
    setShowExportMenu(false);
    setExportError(null);

    try {
      if (type === 'csv') {
        exportToCSV(rawData, dashboard.title);
      } else if (dashboardRef.current) {
        if (type === 'png') {
          await exportToPNG(dashboardRef.current, dashboard.title, theme);
        } else {
          await exportToPDF(dashboardRef.current, dashboard.title, theme);
        }
      }
    } catch {
      setExportError('Export failed. Try a simpler query with fewer charts.');
    }
  };

  return (
    <motion.div
      ref={dashboardRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-20"
    >
      {/* Dashboard header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-3xl font-bold font-display">{dashboard.title}</h2>
            <span
              className={cn(
                'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border',
                dashboard.confidence >= 80
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : dashboard.confidence >= 60
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              )}
            >
              {dashboard.confidence}% Confidence
            </span>
          </div>
          <p className="text-muted text-sm">
            Analyst Report &bull; {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Deep Dive button */}
          <button
            onClick={onDeepDive}
            disabled={isDeepDiving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-sm font-bold hover:bg-brand-primary/20 transition-all disabled:opacity-50"
          >
            {isDeepDiving ? (
              <Activity size={16} className="animate-spin" />
            ) : (
              <Zap size={16} />
            )}
            Deep Dive
          </button>

          {/* Export menu */}
          <div className="relative" ref={exportMenuRef}>
            <button
              onClick={() => setShowExportMenu((prev) => !prev)}
              className="p-2 rounded-lg bg-surface-dark border border-border-dark text-muted hover:text-brand-primary transition-all"
              aria-label="Export options"
            >
              <Download size={18} />
            </button>
            <AnimatePresence>
              {showExportMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-full right-0 mb-2 flex flex-col bg-surface-dark border border-border-dark rounded-xl shadow-2xl overflow-hidden min-w-[160px] z-[100]"
                >
                  <div className="px-4 py-2 border-b border-border-dark text-[10px] font-bold text-muted uppercase tracking-widest bg-bg-dark/50">
                    Export
                  </div>
                  {[
                    { type: 'csv' as const, label: 'CSV', Icon: FileText, color: 'text-emerald-400' },
                    { type: 'png' as const, label: 'PNG', Icon: FileImage, color: 'text-blue-400' },
                    { type: 'pdf' as const, label: 'PDF', Icon: FileJson, color: 'text-rose-400' },
                  ].map(({ type, label, Icon, color }) => (
                    <button
                      key={type}
                      onClick={() => handleExport(type)}
                      className="flex items-center gap-3 px-4 py-3 text-xs hover:bg-hover-bg transition-colors text-left group"
                    >
                      <Icon size={14} className={cn(color, 'group-hover:scale-110 transition-transform')} />
                      Export as {label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={onClear}
            className="px-4 py-2 rounded-lg border border-border-dark text-sm text-muted hover:text-rose-400 hover:border-rose-400/50 transition-all"
          >
            Clear
          </button>
        </div>
      </div>

      {exportError && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
          {exportError}
        </div>
      )}

      {/* Question / chart count row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-surface-dark border border-border-dark">
          <div className="text-[10px] text-muted font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
            <HelpCircle size={12} className="text-brand-primary" />
            Your Question
          </div>
          <p className="text-xs text-main italic">"{dashboard.userQuestion}"</p>
        </div>
        <div className="p-4 rounded-2xl bg-surface-dark border border-border-dark">
          <div className="text-[10px] text-muted font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
            <LayoutDashboard size={12} className="text-brand-primary" />
            Visualisation
          </div>
          <p className="text-xs text-main">{dashboard.charts?.length ?? 0} Charts Generated</p>
        </div>
      </div>

      {/* Low-confidence warning */}
      {dashboard.confidence < 60 && (
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex gap-3 items-center">
          <AlertCircle size={18} className="text-amber-500 shrink-0" />
          <p className="text-xs text-amber-400/80">
            Low confidence detected. Consider refining your question for better results.
          </p>
        </div>
      )}

      {viewMode === 'dashboard' ? (
        <>
          {/* KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {dashboard.kpis?.map((kpi, i) => (
              <KPICard key={i} kpi={kpi} index={i} />
            ))}
          </div>

          {/* Charts grid */}
          <div className="grid grid-cols-12 gap-6">
            {dashboard.charts?.map((chart, i) => (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className={cn(
                  'bento-card shadow-xl',
                  chart.size === 'col-12'
                    ? 'col-span-12'
                    : chart.size === 'col-8'
                    ? 'col-span-12 lg:col-span-8'
                    : chart.size === 'col-4'
                    ? 'col-span-12 lg:col-span-4'
                    : 'col-span-12 lg:col-span-6'
                )}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-sm font-bold font-display">{chart.title}</h3>
                    {chart.subtitle && (
                      <p className="text-[10px] text-muted mt-1">{chart.subtitle}</p>
                    )}
                  </div>
                  <span className="px-2 py-1 rounded bg-brand-primary/10 border border-brand-primary/20 text-[10px] text-brand-primary font-bold uppercase">
                    {chart.type}
                  </span>
                </div>
                <div className="h-72">
                  <ChartRenderer chart={chart} theme={theme} />
                </div>
                {chart.insight && (
                  <div className="mt-6 p-4 rounded-xl bg-bg-dark border border-border-dark">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-2">
                      Insight
                    </p>
                    <p className="text-xs text-main leading-relaxed italic">{chart.insight}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Insights + deep-dive section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Key insights */}
              <div className="bento-card bg-gradient-to-br from-surface-dark to-bg-dark">
                <p className="text-brand-primary text-[10px] font-bold tracking-widest uppercase mb-6">
                  Key Insights
                </p>
                <div className="space-y-4">
                  {dashboard.insights?.map((insight, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + i * 0.1 }}
                      className="flex gap-4 p-4 rounded-2xl bg-hover-bg border border-transparent hover:border-brand-primary/30 transition-all group"
                    >
                      <div className="w-6 h-6 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary text-[10px] font-bold shrink-0 group-hover:bg-brand-primary group-hover:text-black transition-all">
                        {i + 1}
                      </div>
                      <p className="text-sm text-main leading-relaxed">{insight}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Deep dive report */}
              {dashboard.deepDive && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bento-card bg-brand-primary/5 border-brand-primary/20"
                >
                  <div className="flex items-center gap-3 text-brand-primary text-[10px] font-bold tracking-widest uppercase mb-6">
                    <Globe size={16} />
                    Market Deep Dive
                  </div>
                  <div className="markdown-body">
                    <Markdown>{dashboard.deepDive}</Markdown>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Data integrity card */}
            <div className="bento-card flex flex-col justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary mx-auto mb-6">
                <Info size={32} />
              </div>
              <h4 className="text-lg font-bold font-display mb-3">Data Integrity</h4>
              <p className="text-xs text-muted leading-relaxed">
                This analysis is based solely on the Individual Death Claims dataset. No external
                data sources are used in generating these metrics.
              </p>
              <div className="mt-8 pt-8 border-t border-border-dark flex items-center justify-center gap-4">
                <div className="flex flex-col items-center">
                  <div className="text-xl font-bold font-display">{rawData?.length ?? 0}</div>
                  <div className="text-[9px] text-muted uppercase tracking-widest">Rows</div>
                </div>
                <div className="w-px h-8 bg-border-dark" />
                <div className="flex flex-col items-center">
                  <div className="text-xl font-bold font-display">21</div>
                  <div className="text-[9px] text-muted uppercase tracking-widest">Columns</div>
                </div>
              </div>
            </div>
          </div>

          {/* Follow-up suggestions */}
          {followUps.length > 0 && (
            <div className="space-y-4">
              <p className="text-[10px] text-muted font-bold tracking-widest uppercase">
                Suggested Follow-ups
              </p>
              <div className="flex flex-wrap gap-3">
                {followUps.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => onFollowUp(q)}
                    className="px-4 py-2 rounded-full bg-hover-bg border border-border-dark text-xs text-muted hover:border-brand-primary hover:text-brand-primary transition-all flex items-center gap-2"
                  >
                    {q}
                    <ArrowRight size={12} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Data table view */
        <div className="bento-card overflow-hidden p-0">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-dark border-b border-border-dark">
                  {Object.keys(rawData[0] ?? {}).map((key) => (
                    <th
                      key={key}
                      className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted whitespace-nowrap"
                    >
                      {key.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-dark">
                {rawData.map((row, i) => (
                  <tr key={i} className="hover:bg-hover-bg transition-colors">
                    {Object.values(row).map((val, j) => (
                      <td key={j} className="px-6 py-4 text-xs text-main whitespace-nowrap">
                        {typeof val === 'number' ? val.toLocaleString() : String(val ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
