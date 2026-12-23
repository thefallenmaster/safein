import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileText,
  ImageDown,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AnalysisResult } from '../engine/analyser';
import { buildTextReport, downloadSummaryPng, downloadTextReport } from '../utils/export';
import { EntityCards } from './EntityCards';
import { HighlightedMessage } from './HighlightedMessage';
import { LiveVerifyPanel } from './LiveVerifyPanel';

interface ResultDashboardProps {
  result: AnalysisResult;
  isDark: boolean;
  onNotify: (msg: string) => void;
}

export function ResultDashboard({ result, isDark, onNotify }: ResultDashboardProps) {
  const [rulesExpanded, setRulesExpanded] = useState(result.signals.length <= 5);
  const isHighRisk = result.verdict === 'high_risk';
  const isSuspicious = result.verdict === 'suspicious';

  const strokeColor = isHighRisk ? '#EF4444' : isSuspicious ? '#F59E0B' : '#10B981';
  const VerdictIcon = isHighRisk ? ShieldAlert : isSuspicious ? AlertTriangle : ShieldCheck;

  const badgeClass = isHighRisk
    ? 'text-red-600 dark:text-red-400'
    : isSuspicious
    ? 'text-amber-600 dark:text-amber-400'
    : 'text-emerald-600 dark:text-emerald-400';

  const surfaceTint = isHighRisk
    ? 'bg-red-50/60 dark:bg-red-950/20 border-red-200/80 dark:border-red-900/50'
    : isSuspicious
    ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-900/50'
    : 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/50';

  const radius = 50;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (result.riskScore / 100) * circumference;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} copied.`);
    } catch {
      onNotify('Copy blocked.');
    }
  };

  return (
    <article
      key={`${result.timestamp}-${result.riskScore}`}
      className="bg-white dark:bg-[#0D1833] border border-blue-100 dark:border-blue-900/50 rounded-2xl shadow-card overflow-hidden animate-reveal"
    >
      {/* Compact Verdict Strip */}
      <div className={`px-5 py-5 md:px-6 border-b ${surfaceTint}`}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Score Arc */}
          <div className="relative w-28 h-16 flex items-end justify-center shrink-0">
            <svg viewBox="0 0 124 68" className="w-28 h-16 overflow-visible" aria-hidden="true">
              <path
                d="M 12 60 A 50 50 0 0 1 112 60"
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                strokeLinecap="round"
                className="text-slate-200 dark:text-slate-800"
              />
              <path
                d="M 12 60 A 50 50 0 0 1 112 60"
                fill="none"
                stroke={strokeColor}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </svg>
            <div className="absolute bottom-0 text-center">
              <span className="font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-slate-50 leading-none">
                {result.riskScore}
              </span>
              <span className="font-mono text-[10px] text-slate-500 ml-0.5">/100</span>
            </div>
          </div>

          {/* Verdict & Category */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${badgeClass}`}>
              <VerdictIcon className="w-4 h-4 shrink-0" />
              <span>{result.verdictLabel}</span>
            </div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-950 dark:text-slate-50 font-display leading-snug break-words">
              {result.primaryCategory.label}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              <span>{result.signals.length} signals</span>
              <span aria-hidden="true">·</span>
              <span className="uppercase">{result.inputType}</span>
              <span aria-hidden="true">·</span>
              <span>{result.scanDurationMs}ms</span>
            </div>
          </div>

          {/* Minimal Export Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                downloadSummaryPng(result, isDark);
                onNotify('Summary PNG saved.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              <ImageDown className="w-3.5 h-3.5" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy(buildTextReport(result), 'Report')}
              title="Copy report"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Copy</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadTextReport(result);
                onNotify('TXT saved.');
              }}
              title="Download TXT"
              className="inline-flex items-center justify-center p-2 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 md:p-6 space-y-6">
        {/* Highlighted Text */}
        <HighlightedMessage text={result.input} highlights={result.highlights} />

        {/* Live DNS/RDAP + Official Govt Portals */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
          <LiveVerifyPanel result={result} onNotify={onNotify} />
        </div>

        {/* Extracted Defanged Entities */}
        {(result.entities.urls.length > 0 ||
          result.entities.upiIds.length > 0 ||
          result.entities.phones.length > 0 ||
          result.entities.amounts.length > 0) && (
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
            <EntityCards entities={result.entities} onCopy={handleCopy} />
          </div>
        )}

        {/* Signals & Next Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          {/* Flagged Rules */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setRulesExpanded((prev) => !prev)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
            >
              <span>Flags ({result.signals.length})</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${rulesExpanded ? 'rotate-180' : ''}`}
              />
            </button>

            {rulesExpanded && (
              result.signals.length === 0 ? (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>No scam patterns detected.</span>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {result.signals.map((sig) => (
                    <li key={sig.id} className="px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200 break-words leading-snug">
                        {sig.label}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums shrink-0 ${
                          sig.severity === 'red'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        +{sig.weight}
                      </span>
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>

          {/* Concise Action Steps */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Next Steps
            </div>
            <ul className="space-y-2 p-3.5 rounded-xl bg-[#F8FAFF] dark:bg-[#09132B]/70 border border-blue-100 dark:border-blue-900/40">
              {result.recommendations.slice(0, 3).map((rec, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 tabular-nums mt-0.5">
                    0{i + 1}
                  </span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}
