import { useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { HighlightSpan } from '../engine/analyser';

interface HighlightedMessageProps {
  text: string;
  highlights: HighlightSpan[];
}

export function HighlightedMessage({ text, highlights }: HighlightedMessageProps) {
  const [activeSpan, setActiveSpan] = useState<HighlightSpan | null>(null);

  const segments: Array<{ text: string; span?: HighlightSpan; key: string }> = [];
  let cursor = 0;

  for (let i = 0; i < highlights.length; i++) {
    const span = highlights[i];
    if (span.start > cursor) {
      segments.push({ text: text.slice(cursor, span.start), key: `p-${cursor}` });
    }
    segments.push({ text: text.slice(span.start, span.end), span, key: `h-${i}-${span.start}` });
    cursor = span.end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), key: `p-end-${cursor}` });
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-900 dark:text-slate-100">Highlighted Text</span>
        <span className="text-[11px] text-slate-400">
          {highlights.length > 0 ? `${highlights.length} flagged · hover to inspect` : 'Clean'}
        </span>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-[13px] leading-7 text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words font-mono">
        {segments.map((seg) => {
          if (!seg.span) return <span key={seg.key}>{seg.text}</span>;
          const isRed = seg.span.severity === 'red';
          return (
            <button
              key={seg.key}
              type="button"
              onClick={() => setActiveSpan(activeSpan?.start === seg.span!.start ? null : seg.span!)}
              onMouseEnter={() => setActiveSpan(seg.span!)}
              className={`inline text-left font-mono rounded px-1 py-0.5 mx-0.5 underline decoration-2 underline-offset-4 transition-colors cursor-pointer ${
                isRed
                  ? 'bg-red-500/12 dark:bg-red-500/20 text-red-900 dark:text-red-200 decoration-red-500'
                  : 'bg-amber-500/15 dark:bg-amber-500/20 text-amber-950 dark:text-amber-200 decoration-amber-500'
              }`}
            >
              {seg.text}
            </button>
          );
        })}
      </div>

      {activeSpan && (
        <div
          className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs animate-fade ${
            activeSpan.severity === 'red'
              ? 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-900/60 text-red-900 dark:text-red-100'
              : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-100'
          }`}
        >
          {activeSpan.severity === 'red' ? (
            <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <span className="font-semibold">{activeSpan.label}:</span>{' '}
            <span className="opacity-90">{activeSpan.explanation}</span>
          </div>
        </div>
      )}
    </div>
  );
}
