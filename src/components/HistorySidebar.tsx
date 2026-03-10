import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type { HistoryEntry } from '../types';

interface Props {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClose: () => void;
}

/**
 * Slide-in sidebar that lists the user's previous queries in the current session.
 * Clicking an entry restores the associated dashboard and raw data.
 */
export default function HistorySidebar({ history, onSelect, onClose }: Props) {
  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      exit={{ x: -300 }}
      className="absolute left-0 top-0 bottom-0 w-72 bg-surface-dark border-r border-border-dark z-40 flex flex-col shadow-2xl"
    >
      <div className="p-4 border-b border-border-dark flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted">Session History</h3>
        <button onClick={onClose} className="text-muted hover:text-main">
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {history.length === 0 ? (
          <div className="text-center py-10 text-[10px] text-muted">No queries yet</div>
        ) : (
          history.map((entry, i) => (
            <button
              key={i}
              onClick={() => { onSelect(entry); onClose(); }}
              className="w-full text-left p-3 rounded-xl bg-hover-bg border border-transparent hover:border-brand-primary/30 transition-all group"
            >
              <p className="text-xs text-main line-clamp-2 mb-1 group-hover:text-brand-primary transition-colors">
                {entry.query}
              </p>
              <p className="text-[10px] text-muted">{entry.dashboard.title}</p>
            </button>
          ))
        )}
      </div>
    </motion.aside>
  );
}
