import { motion } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { KPICard as KPICardProps } from '../types';
import { cn } from '../utils';

interface Props {
  kpi: KPICardProps;
  index: number;
}

/**
 * Displays a single KPI metric card with an optional trend indicator.
 * Staggered entrance animation is driven by the `index` prop.
 */
export default function KPICard({ kpi, index }: Props) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: index * 0.1 }}
      className="bento-card relative overflow-hidden group shadow-lg"
    >
      {/* Decorative background circle */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full -mr-12 -mt-12 group-hover:scale-110 transition-transform" />

      <div className="text-[10px] text-muted font-bold tracking-widest uppercase mb-2">
        {kpi.label}
      </div>
      <div className="text-3xl font-bold font-display">{kpi.value}</div>

      {kpi.change && (
        <div
          className={cn(
            'flex items-center gap-1 text-xs mt-3',
            kpi.trend === 'up' ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          {kpi.trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {kpi.change}
        </div>
      )}
    </motion.div>
  );
}
