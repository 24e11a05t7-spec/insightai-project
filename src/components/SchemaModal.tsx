import { motion } from 'motion/react';
import { X, Table as TableIcon } from 'lucide-react';
import type { SchemaColumn } from '../types';

interface Props {
  schema: SchemaColumn[];
  onClose: () => void;
}

/**
 * Modal overlay that shows the dataset's table schema with column names,
 * types, and descriptions.
 */
export default function SchemaModal({ schema, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-surface-dark border border-border-dark rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-border-dark flex items-center justify-between bg-bg-dark/50">
          <div>
            <h3 className="text-lg font-bold font-display">Dataset Overview</h3>
            <p className="text-xs text-muted">Available tables and fields for analysis</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-hover-bg text-muted hover:text-main transition-all"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Column grid */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="flex items-center gap-2 mb-4">
            <TableIcon size={16} className="text-brand-primary" />
            <h4 className="text-sm font-bold uppercase tracking-widest text-main">
              Table: claims
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {schema.map((col, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-bg-dark border border-border-dark hover:border-brand-primary/30 transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-brand-primary font-bold">{col.name}</span>
                  <span className="text-[10px] text-muted uppercase tracking-tighter">{col.type}</span>
                </div>
                <p className="text-[10px] text-muted leading-relaxed group-hover:text-main transition-colors">
                  {col.description || 'No description available'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer hint */}
        <div className="p-4 border-t border-border-dark bg-bg-dark/30 text-center">
          <p className="text-[10px] text-muted uppercase tracking-widest">
            Tip: Ask about trends, comparisons, or specific metrics using these fields.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
