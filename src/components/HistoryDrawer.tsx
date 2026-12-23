import { useEffect, useState } from 'react';
import {
  Clock,
  Lock,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Verdict } from '../engine/rules';

export interface HistoryItem {
  id: string;
  input: string;
  riskScore: number;
  verdict: Verdict;
  categoryLabel: string;
  timestamp: number;
}

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  items: HistoryItem[];
  saveHistoryEnabled: boolean;
  onToggleSaveHistory: (enabled: boolean) => void;
  onSelect: (input: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

function verdictText(verdict: Verdict): { label: string; cls: string } {
  if (verdict === 'high_risk') return { label: 'High Risk', cls: 'text-red-600 dark:text-red-400' };
  if (verdict === 'suspicious') return { label: 'Caution', cls: 'text-amber-600 dark:text-amber-400' };
  return { label: 'Safe', cls: 'text-emerald-600 dark:text-emerald-400' };
}

export function HistoryDrawer({
  open,
  onClose,
  items,
  saveHistoryEnabled,
  onToggleSaveHistory,
  onSelect,
  onDeleteItem,
  onClearAll,
}: HistoryDrawerProps) {
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.input.toLowerCase().includes(q) ||
      item.categoryLabel.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Local scan history">
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] animate-fade"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl animate-slide-right">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Recent Scans
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              ({items.length})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Privacy Toggle */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Save scans locally in browser</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={saveHistoryEnabled}
            onClick={() => onToggleSaveHistory(!saveHistoryEnabled)}
            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
              saveHistoryEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                saveHistoryEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Search */}
        {items.length > 0 && (
          <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter saved scans…"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.length === 0 ? (
            <div className="px-6 py-16 text-center space-y-2">
              <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {items.length === 0 ? 'No local scans saved yet' : 'No matching scans'}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                {saveHistoryEnabled
                  ? 'Every check is saved strictly inside your browser’s localStorage — nothing is ever uploaded.'
                  : 'History saving is turned off. Scans stay only in memory until you close this tab.'}
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const v = verdictText(item.verdict);
              return (
                <div
                  key={item.id}
                  className="px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-start gap-3 group"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item.input);
                      onClose();
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer space-y-1"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-semibold ${v.cls}`}>{v.label}</span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {item.riskScore}/100
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="text-slate-400 truncate">
                        {new Date(item.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {item.categoryLabel}
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {item.input}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label="Delete scan from history"
                    className="p-1.5 text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 rounded-md transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Clear */}
        {items.length > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Stored in localStorage only
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
