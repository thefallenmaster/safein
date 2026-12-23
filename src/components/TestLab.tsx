import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  FlaskConical,
  Play,
  Search,
  XCircle,
} from 'lucide-react';
import { analyseInput, AnalysisResult } from '../engine/analyser';
import { Verdict } from '../engine/rules';
import { TEST_CASES, TestCase } from '../data/testCases';

interface TestLabProps {
  onLoadCase: (text: string) => void;
}

interface BenchmarkRow {
  testCase: TestCase;
  result: AnalysisResult;
  passed: boolean;
  /** True if safe message was flagged suspicious/high_risk */
  isFalsePositive: boolean;
  /** True if real scam was rated safe */
  isFalseNegative: boolean;
}

interface SuiteSummary {
  rows: BenchmarkRow[];
  total: number;
  passed: number;
  failed: number;
  accuracyPct: number;
  falsePositiveCount: number;
  safeTotal: number;
  fprPct: number;
  falseNegativeCount: number;
  scamTotal: number;
  fnrPct: number;
  durationMs: number;
  byCategory: Array<{
    label: string;
    total: number;
    passed: number;
    accuracyPct: number;
  }>;
}

function runSuite(): SuiteSummary {
  const start = performance.now();
  const rows: BenchmarkRow[] = TEST_CASES.map((tc) => {
    const result = analyseInput(tc.input);
    const passed = result.verdict === tc.expectedVerdict;
    const isFalsePositive = !tc.isScam && result.verdict !== 'safe';
    const isFalseNegative = tc.isScam && result.verdict === 'safe';
    return {
      testCase: tc,
      result,
      passed,
      isFalsePositive,
      isFalseNegative,
    };
  });
  const end = performance.now();

  const total = rows.length;
  const passed = rows.filter((r) => r.passed).length;
  const failed = total - passed;
  const safeRows = rows.filter((r) => !r.testCase.isScam);
  const scamRows = rows.filter((r) => r.testCase.isScam);
  const falsePositiveCount = safeRows.filter((r) => r.isFalsePositive).length;
  const falseNegativeCount = scamRows.filter((r) => r.isFalseNegative).length;

  const catMap = new Map<string, { label: string; total: number; passed: number }>();
  for (const r of rows) {
    const key = r.testCase.categoryLabel;
    const entry = catMap.get(key) ?? { label: key, total: 0, passed: 0 };
    entry.total += 1;
    if (r.passed) entry.passed += 1;
    catMap.set(key, entry);
  }

  return {
    rows,
    total,
    passed,
    failed,
    accuracyPct: Number(((passed / total) * 100).toFixed(1)),
    falsePositiveCount,
    safeTotal: safeRows.length,
    fprPct: Number(((falsePositiveCount / Math.max(1, safeRows.length)) * 100).toFixed(1)),
    falseNegativeCount,
    scamTotal: scamRows.length,
    fnrPct: Number(((falseNegativeCount / Math.max(1, scamRows.length)) * 100).toFixed(1)),
    durationMs: Number((end - start).toFixed(1)),
    byCategory: Array.from(catMap.values()).map((c) => ({
      ...c,
      accuracyPct: Number(((c.passed / c.total) * 100).toFixed(0)),
    })),
  };
}

function verdictShort(verdict: Verdict): string {
  if (verdict === 'high_risk') return 'High Risk';
  if (verdict === 'suspicious') return 'Caution';
  return 'Safe';
}

function verdictColor(verdict: Verdict): string {
  if (verdict === 'high_risk') return 'text-red-600 dark:text-red-400';
  if (verdict === 'suspicious') return 'text-amber-600 dark:text-amber-400';
  return 'text-emerald-600 dark:text-emerald-400';
}

export function TestLab({ onLoadCase }: TestLabProps) {
  const [summary, setSummary] = useState<SuiteSummary | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'passed' | 'failed'>('all');

  const categories = useMemo(
    () => Array.from(new Set(TEST_CASES.map((tc) => tc.categoryLabel))),
    []
  );

  const handleRun = () => {
    const result = runSuite();
    setSummary(result);
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = summary
      ? summary.rows
      : TEST_CASES.map((tc) => ({
          testCase: tc,
          result: null as AnalysisResult | null,
          passed: null as boolean | null,
        }));

    return list.filter((item) => {
      if (categoryFilter !== 'all' && item.testCase.categoryLabel !== categoryFilter) return false;
      if (summary && statusFilter === 'passed' && !item.passed) return false;
      if (summary && statusFilter === 'failed' && item.passed) return false;
      if (q) {
        return (
          item.testCase.id.toLowerCase().includes(q) ||
          item.testCase.label.toLowerCase().includes(q) ||
          item.testCase.input.toLowerCase().includes(q) ||
          item.testCase.categoryLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [summary, search, categoryFilter, statusFilter]);

  return (
    <section className="space-y-6 animate-reveal">
      {/* Header & Run Trigger */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-7 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Self-Test Benchmark Suite</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{TEST_CASES.length} curated cases</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Verify the live heuristic engine
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Run {TEST_CASES.length} realistic Indian scam messages, phishing URLs, APK traps, and legitimate OTP/bank alerts directly against the browser analyser. Click any row to load it into the scanner.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRun}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{summary ? `Re-run All ${TEST_CASES.length} Tests` : `Run All ${TEST_CASES.length} Tests`}</span>
        </button>
      </div>

      {/* Benchmark KPIs after running */}
      {summary && (
        <div className="space-y-4 animate-reveal">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Overall Accuracy
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {summary.accuracyPct}%
              </div>
              <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {summary.passed} passed · {summary.failed} failed
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                False Positive Rate
              </div>
              <div
                className={`mt-2 font-mono text-3xl font-bold tabular-nums ${
                  summary.falsePositiveCount === 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {summary.fprPct}%
              </div>
              <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {summary.falsePositiveCount} / {summary.safeTotal} safe flagged
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                False Negative Rate
              </div>
              <div
                className={`mt-2 font-mono text-3xl font-bold tabular-nums ${
                  summary.falseNegativeCount === 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {summary.fnrPct}%
              </div>
              <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {summary.falseNegativeCount} / {summary.scamTotal} scams missed
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Runtime
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {summary.durationMs}ms
              </div>
              <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {(summary.durationMs / summary.total).toFixed(3)}ms per case
              </div>
            </div>
          </div>

          {/* Per-Category Breakdown */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3.5">
              Accuracy by Category
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
              {summary.byCategory.map((cat) => (
                <div key={cat.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate pr-2">
                      {cat.label}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {cat.passed}/{cat.total} ({cat.accuracyPct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        cat.accuracyPct === 100
                          ? 'bg-emerald-500'
                          : cat.accuracyPct >= 85
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${cat.accuracyPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters & Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cases, URLs, or IDs…"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 dark:focus:border-slate-600"
            />
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Categories ({TEST_CASES.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status Segmented Control */}
          {summary && (
            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-medium">
              {(['all', 'passed', 'failed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === status
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {status === 'all'
                    ? `All`
                    : status === 'passed'
                    ? `Passed (${summary.passed})`
                    : `Failed (${summary.failed})`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Table */}
        <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 w-16">ID</th>
                <th className="py-3 px-4 min-w-[240px]">Test Case</th>
                <th className="py-3 px-4 whitespace-nowrap">Category</th>
                <th className="py-3 px-4 whitespace-nowrap">Expected</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Score</th>
                <th className="py-3 px-4 whitespace-nowrap">Result</th>
                <th className="py-3 px-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filteredItems.map((item) => {
                const { testCase, result, passed } = item;
                return (
                  <tr
                    key={testCase.id}
                    onClick={() => onLoadCase(testCase.input)}
                    className="group hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {testCase.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">
                        {testCase.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate max-w-md mt-0.5">
                        {testCase.input}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {testCase.categoryLabel}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${verdictColor(testCase.expectedVerdict)}`}>
                      {verdictShort(testCase.expectedVerdict)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {result ? `${result.riskScore}/100` : '—'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {result ? (
                        passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400 font-medium">
                            <XCircle className="w-3.5 h-3.5" />
                            Got {verdictShort(result.verdict)}
                          </span>
                        )
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">Not run</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-700 dark:text-slate-600 dark:group-hover:text-slate-200 transition-colors" />
                    </td>
                  </tr>
                );
              })}

              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No test cases match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
