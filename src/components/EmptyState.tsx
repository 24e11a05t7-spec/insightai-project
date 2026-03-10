import { motion } from 'motion/react';
import { Zap } from 'lucide-react';
import type { GlobalKPIs } from '../types';

const FEATURED_QUERIES = [
  { q: 'Total claims paid amount by year', icon: '💰', label: 'Annual Payouts' },
  { q: 'Top 10 insurers by claims settlement ratio', icon: '🏆', label: 'Top Performers' },
  { q: 'Trend of claims intimated vs paid over years', icon: '📈', label: 'Claims Trend' },
  { q: 'Compare LIC, HDFC Life, and SBI Life settlement ratios', icon: '⚖️', label: 'Peer Comparison' },
  { q: 'Total amount of claims pending at end of year by insurer', icon: '⏳', label: 'Pending Analysis' },
];

interface Props {
  globalKpis: GlobalKPIs | null;
  onQuerySelect: (query: string) => void;
}

/**
 * Landing screen shown when no dashboard has been generated yet.
 * Displays headline copy, preset query cards, and global KPI overview.
 */
export default function EmptyState({ globalKpis, onQuerySelect }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-10 text-center"
    >
      <div className="text-[10px] tracking-[0.3em] text-brand-primary font-bold uppercase mb-6">
        ✦ Conversational Business Intelligence
      </div>

      <h2 className="text-5xl font-extrabold font-display mb-6 leading-tight">
        Ask questions.<br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
          Get dashboards.
        </span>
      </h2>

      <p className="text-muted text-lg max-w-xl mb-12 leading-relaxed">
        Type any business question in the assistant panel. InsightAI queries your data, selects
        the right visualisations, and builds an interactive dashboard — instantly.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-3xl">
        <div className="col-span-full mb-4">
          <div className="flex items-center gap-2 text-[10px] font-bold text-brand-primary uppercase tracking-[0.2em]">
            <Zap size={12} />
            Popular Questions
          </div>
        </div>

        {FEATURED_QUERIES.map((item, i) => (
          <button
            key={i}
            onClick={() => onQuerySelect(item.q)}
            className="flex items-center gap-4 p-4 rounded-xl bg-surface-dark border border-border-dark hover:border-brand-primary hover:bg-brand-primary/5 transition-all group text-left"
          >
            <span className="text-xl shrink-0">{item.icon}</span>
            <div>
              <div className="text-xs font-bold text-main group-hover:text-brand-primary transition-colors">
                {item.label}
              </div>
              <div className="text-[10px] text-muted line-clamp-1 mt-0.5">{item.q}</div>
            </div>
          </button>
        ))}

        {/* Global KPIs overview */}
        {globalKpis && (
          <div className="col-span-full mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bento-card">
              <div className="text-[10px] text-muted font-bold tracking-widest uppercase mb-2">
                Total Claims Paid
              </div>
              <div className="text-2xl font-bold font-display text-brand-primary">
                ₹{globalKpis.total_paid.toFixed(2)} Cr
              </div>
            </div>
            <div className="bento-card">
              <div className="text-[10px] text-muted font-bold tracking-widest uppercase mb-2">
                Total Rejections
              </div>
              <div className="text-2xl font-bold font-display text-rose-500 dark:text-rose-400">
                {globalKpis.total_rejected.toLocaleString()}
              </div>
            </div>
            <div className="bento-card">
              <div className="text-[10px] text-muted font-bold tracking-widest uppercase mb-2">
                Avg Settlement Ratio
              </div>
              <div className="text-2xl font-bold font-display text-emerald-600 dark:text-emerald-400">
                {(globalKpis.avg_settlement_ratio * 100).toFixed(1)}%
              </div>
            </div>
            <div className="bento-card">
              <div className="text-[10px] text-muted font-bold tracking-widest uppercase mb-2">
                Top Performer
              </div>
              <div className="text-2xl font-bold font-display text-violet-600 dark:text-violet-400">
                {globalKpis.top_insurer}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
