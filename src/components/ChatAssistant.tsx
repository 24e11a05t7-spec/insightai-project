import { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Mic, MicOff, Plus, Activity } from 'lucide-react';
import type { ChatMessage } from '../types';
import { cn } from '../utils';

const STARTER_SUGGESTIONS = [
  'Settlement ratio by insurer',
  'Total claims rejected in 2021-22',
  'Trend of pending claims amount',
  'Compare LIC vs SBI Life',
];

interface Props {
  messages: ChatMessage[];
  query: string;
  isLoading: boolean;
  isListening: boolean;
  onQueryChange: (value: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
  onToggleListening: () => void;
  onNewSearch: () => void;
  onSuggestionClick: (text: string) => void;
}

/**
 * Chat panel that lives on the right side of the layout.
 * Handles message display, voice input, and query submission.
 */
export default function ChatAssistant({
  messages,
  query,
  isLoading,
  isListening,
  onQueryChange,
  onSubmit,
  onToggleListening,
  onNewSearch,
  onSuggestionClick,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to latest message when history updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <aside className="w-[30%] min-w-[320px] border-l border-border-dark bg-surface-dark flex flex-col">
      {/* Panel header */}
      <div className="p-4 border-b border-border-dark flex items-center justify-between">
        <h3 className="text-sm font-bold font-display uppercase tracking-wider">
          Assistant
        </h3>
        <button
          onClick={onNewSearch}
          className="p-1.5 rounded-lg hover:bg-hover-bg text-muted hover:text-brand-primary transition-all flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-tighter"
          title="Start new search"
        >
          <Plus size={14} />
          New
        </button>
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6">
            <div className="w-12 h-12 rounded-full bg-bg-dark border border-border-dark flex items-center justify-center mb-4">
              <Activity size={20} className="text-muted" />
            </div>
            <p className="text-xs text-muted leading-relaxed mb-8">
              Ask a question about the insurance claims dataset to get started.
            </p>
            <div className="w-full space-y-2">
              <div className="text-[9px] font-bold text-muted uppercase tracking-widest text-left mb-2">
                Suggestions
              </div>
              {STARTER_SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => onSuggestionClick(s)}
                  className="w-full text-left p-2.5 rounded-lg bg-bg-dark border border-border-dark text-[10px] text-muted hover:border-brand-primary hover:text-brand-primary transition-all flex items-center justify-between group"
                >
                  {s}
                  <Plus size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[90%] p-4 rounded-2xl text-xs leading-relaxed shadow-lg',
                  msg.role === 'user'
                    ? 'bg-brand-secondary/20 border border-brand-secondary/30 text-main'
                    : 'bg-bg-dark border border-border-dark text-muted'
                )}
              >
                {msg.content}
              </div>
            </motion.div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="p-4 border-t border-border-dark bg-bg-dark/50">
        <form onSubmit={onSubmit} className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-xl blur opacity-10 group-focus-within:opacity-30 transition-opacity" />
          <div className="relative flex items-center bg-surface-dark border border-border-dark rounded-xl p-1.5 focus-within:border-brand-primary transition-all">
            <button
              type="button"
              onClick={onToggleListening}
              className={cn(
                'p-2 rounded-lg transition-all',
                isListening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'text-muted hover:text-brand-primary'
              )}
              aria-label={isListening ? 'Stop listening' : 'Start voice input'}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={isListening ? 'Listening…' : 'Ask a question…'}
              className="flex-1 bg-transparent border-none focus:ring-0 text-xs py-2 px-3 placeholder:text-muted/50"
            />
            <button
              type="submit"
              disabled={!query.trim() || isLoading}
              className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white disabled:opacity-50 disabled:grayscale transition-all hover:scale-105 active:scale-95"
              aria-label="Submit query"
            >
              <Send size={14} />
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
}
