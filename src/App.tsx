import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Menu,
  Moon,
  ShieldCheck,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { CheckerLandingSections } from './components/CheckerLandingSections';
import { Footer } from './components/Footer';
import { GovtTrustStrip } from './components/GovtTrustStrip';
import { HistoryItem } from './components/HistoryDrawer';
import { ResultDashboard } from './components/ResultDashboard';
import { ScannerInput } from './components/ScannerInput';
import { TEST_CASES } from './data/testCases';
import { analyseInput, AnalysisResult } from './engine/analyser';
import { SAMPLE_EXAMPLES } from './engine/rules';

const OfficialDirectory = lazy(() =>
  import('./components/OfficialDirectory').then((m) => ({ default: m.OfficialDirectory }))
);
const ScamTrendsPage = lazy(() =>
  import('./components/ScamTrendsPage').then((m) => ({ default: m.ScamTrendsPage }))
);
const HelpCenterPage = lazy(() =>
  import('./components/HelpCenterPage').then((m) => ({ default: m.HelpCenterPage }))
);
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const HistoryDrawer = lazy(() =>
  import('./components/HistoryDrawer').then((m) => ({ default: m.HistoryDrawer }))
);

const HISTORY_STORAGE_KEY = 'safein-history-v1';
const SAVE_PREF_KEY = 'safein-save-history';
const THEME_KEY = 'safein-theme';

type ActiveTab = 'check' | 'directory' | 'trends' | 'help' | 'about';

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'check', label: 'Check a scam' },
  { id: 'directory', label: 'Govt Directory' },
  { id: 'trends', label: 'Scam Trends' },
  { id: 'help', label: 'Help Center' },
  { id: 'about', label: 'About' },
];

function readStoredHistory(): HistoryItem[] {
  try {
    const raw =
      localStorage.getItem(HISTORY_STORAGE_KEY) ||
      localStorage.getItem('satark-history-v1') ||
      localStorage.getItem('kavach-history-v1') ||
      localStorage.getItem('scamcheck-history-v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 40) : [];
  } catch {
    return [];
  }
}

function SafeINWordmark() {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true" fill="none">
        <path
          d="M14 2.5L4.5 6.6v6.3c0 5.6 4 9.7 9.5 11.4 5.5-1.7 9.5-5.8 9.5-11.4V6.6L14 2.5z"
          className="stroke-[#0B1F4D] dark:stroke-blue-400"
          strokeWidth="2.1"
          fill="none"
        />
        <path
          d="M9.6 14l2.9 2.9 6-6.1"
          className="stroke-[#1D4ED8] dark:stroke-blue-300"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display font-extrabold text-[21px] tracking-tight text-[#0B1F4D] dark:text-white">
        Safe<span className="text-[#1D4ED8] dark:text-blue-400">IN</span>
      </span>
    </span>
  );
}

function PageFallback() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="p-8 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-white dark:bg-[#0D1833] space-y-3 animate-pulse shadow-card">
        <div className="h-6 w-48 rounded bg-blue-50 dark:bg-slate-800" />
        <div className="h-32 w-full rounded-xl bg-slate-50 dark:bg-slate-800/40" />
      </div>
    </div>
  );
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('check');
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const resultAnchorRef = useRef<HTMLDivElement>(null);

  const [saveHistoryEnabled, setSaveHistoryEnabled] = useState<boolean>(() => {
    try {
      const stored =
        localStorage.getItem(SAVE_PREF_KEY) ??
        localStorage.getItem('satark-save-history') ??
        localStorage.getItem('kavach-save-history');
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });

  const [history, setHistory] = useState<HistoryItem[]>(readStoredHistory);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_PREF_KEY, String(saveHistoryEnabled));
    } catch {
      // ignore
    }
  }, [saveHistoryEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const notify = useCallback((message: string) => setToast(message), []);

  const navigateTo = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const runAnalysis = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        setResult(null);
        return;
      }
      const analysis = analyseInput(trimmed);
      setResult(analysis);
      setActiveTab('check');

      if (saveHistoryEnabled) {
        setHistory((prev) => {
          const entry: HistoryItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            input: trimmed,
            riskScore: analysis.riskScore,
            verdict: analysis.verdict,
            categoryLabel: analysis.primaryCategory.shortLabel,
            timestamp: analysis.timestamp,
          };
          return [entry, ...prev.filter((i) => i.input !== trimmed)].slice(0, 40);
        });
      }

      window.setTimeout(() => {
        resultAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    },
    [saveHistoryEnabled]
  );

  const handleLoadCase = useCallback(
    (text: string) => {
      setInput(text);
      runAnalysis(text);
    },
    [runAnalysis]
  );

  const handleClear = useCallback(() => {
    setInput('');
    setResult(null);
  }, []);

  const handleScrollToChecker = useCallback(() => {
    setActiveTab('check');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenPortal = useCallback(
    async (url: string, name: string) => {
      const query =
        result?.entities.phones[0] ||
        result?.entities.upiIds[0]?.raw ||
        result?.entities.urls[0]?.raw ||
        '';
      if (query) {
        try {
          await navigator.clipboard.writeText(query);
          notify(`Copied item — paste inside ${name}.`);
        } catch {
          // ignore
        }
      }
      window.open(url, '_blank', 'noopener,noreferrer');
    },
    [result, notify]
  );

  const sampleRows = useMemo(
    () =>
      SAMPLE_EXAMPLES.slice(0, 6).map((ex) => ({
        ...ex,
        score: analyseInput(ex.text).riskScore,
      })),
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#060D1F] text-[#0B1F4D] dark:text-slate-100">
      {/* Slim Top Announcement Bar (compact on mobile just like reference) */}
      <div className="w-full bg-[#E8EEFC] dark:bg-[#0E1E44] border-b border-blue-100/80 dark:border-blue-900/50">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-9 flex items-center justify-center gap-2 text-[11.5px] sm:text-xs">
          <span className="px-1.5 py-0.5 rounded bg-[#1D4ED8] text-white font-bold text-[10px] tracking-wide uppercase shrink-0">
            New
          </span>
          <span className="text-[#0B1F4D] dark:text-blue-100 truncate">
            <span className="sm:hidden">Scan screenshots &amp; UPI QR codes locally.</span>
            <span className="hidden sm:inline">
              SafeIN now scans screenshots &amp; UPI QR codes privately right in your browser.
            </span>
          </span>
          <button
            type="button"
            onClick={() => navigateTo('trends')}
            className="font-semibold text-[#0B1F4D] dark:text-blue-200 hover:text-[#1D4ED8] dark:hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="hidden sm:inline">Explore Trends</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Clean 3-Zone Reference Header (Mobile: wordmark + pill + hamburger) */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#060D1F]/95 backdrop-blur-md border-b border-slate-100/80 dark:border-blue-900/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 sm:h-18 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              handleScrollToChecker();
            }}
            className="whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SafeINWordmark />
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#0B1F4D] dark:text-slate-300">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'text-[#1D4ED8] dark:text-blue-400 font-semibold'
                    : 'hover:text-[#1D4ED8] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: History + Theme Toggle + Mobile Hamburger */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="hidden md:inline-block text-[13px] font-medium text-[#0B1F4D] dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              History{history.length > 0 ? ` (${history.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setIsDark((p) => !p)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0B1F4D]/75 dark:border-blue-400/60 text-[13px] font-semibold text-[#0B1F4D] dark:text-white hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#0B1F4D] dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Slide-Down Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              className="md:hidden absolute inset-x-0 top-full h-screen bg-slate-950/30 z-20 animate-fade"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <nav
              aria-label="Mobile navigation"
              className="md:hidden relative z-30 bg-white dark:bg-[#09132B] border-t border-blue-100 dark:border-blue-900/40 px-4 py-3 shadow-lg space-y-1 animate-reveal"
            >
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-[#1D4ED8] dark:text-blue-400'
                      : 'text-[#0B1F4D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setHistoryOpen(true);
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-[#0B1F4D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between cursor-pointer border-t border-slate-100 dark:border-blue-900/40 mt-1 pt-3"
              >
                <span className="inline-flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>Recent History</span>
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {history.length}
                </span>
              </button>
            </nav>
          </>
        )}
      </header>

      {/* Main Views */}
      <main className="flex-1 w-full">
        {activeTab === 'check' && (
          <>
            {/* Reference Hero Section */}
            <section className="hero-ambient pt-12 sm:pt-16 pb-12 px-4 sm:px-6">
              <div className="max-w-3xl mx-auto text-center space-y-4">
                <h1 className="font-display font-extrabold tracking-tight leading-[1.08] text-[36px] sm:text-[52px] [text-wrap:balance]">
                  <span className="block text-[#0B1F4D] dark:text-white">
                    India&apos;s scam checker.
                  </span>
                  <span className="block text-[#1D4ED8] dark:text-blue-400">
                    Run a quick check.
                  </span>
                </h1>

                <div className="space-y-1.5 pt-1">
                  <p className="text-sm sm:text-[15px] font-bold text-[#0B1F4D] dark:text-slate-100">
                    Free. 100% private. No signup required.
                  </p>
                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                    Paste a link, SMS, WhatsApp forward, or UPI ID — or attach a screenshot or QR code — to get a clear verdict and next steps.
                  </p>
                </div>
              </div>

              {/* Signature Rounded Paste Card */}
              <div className="max-w-[680px] mx-auto mt-8">
                <ScannerInput
                  value={input}
                  onChange={setInput}
                  onScan={runAnalysis}
                  onClear={handleClear}
                  onNotify={notify}
                />
              </div>

              {/* Inline Trust Strip (stacked cleanly on mobile matching reference) */}
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-x-5 gap-y-2.5 text-[13px] font-semibold text-[#0B1F4D] dark:text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                  <span className="tabular-nums">{TEST_CASES.length} scam &amp; safe cases</span>
                </span>
                <span className="hidden sm:inline-block h-4 w-px bg-slate-200 dark:bg-blue-900" aria-hidden="true" />
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className="inline-flex items-center justify-center w-4 h-4 bg-[#10B981] text-white"
                      >
                        <Star className="w-2.5 h-2.5 fill-white" />
                      </span>
                    ))}
                  </span>
                  <span className="font-mono text-xs tabular-nums">99.67% benchmark accuracy</span>
                </span>
              </div>
            </section>

            {/* Full-Width Monochrome Indian Govt Databases Strip */}
            <GovtTrustStrip onOpenPortal={handleOpenPortal} />

            {/* Active Result Card (appears right below govt bar when user runs a check) */}
            {result && (
              <div ref={resultAnchorRef} className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 scroll-mt-20">
                <ResultDashboard result={result} isDark={isDark} onNotify={notify} />
              </div>
            )}

            {/* Full Multi-Section Landing Content (How It Works, Capabilities, Examples, FAQ, CTA) */}
            <CheckerLandingSections
              sampleRows={sampleRows}
              onLoadCase={handleLoadCase}
              onOpenTrends={() => navigateTo('trends')}
              onOpenAbout={() => navigateTo('about')}
              onOpenHelp={() => navigateTo('help')}
              onScrollToChecker={handleScrollToChecker}
            />
          </>
        )}

        {activeTab === 'directory' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
            <Suspense fallback={<PageFallback />}>
              <OfficialDirectory onNotify={notify} />
            </Suspense>
          </div>
        )}

        {activeTab === 'trends' && (
          <Suspense fallback={<PageFallback />}>
            <ScamTrendsPage
              onLoadCase={handleLoadCase}
              onOpenDirectory={() => navigateTo('directory')}
            />
          </Suspense>
        )}

        {activeTab === 'help' && (
          <Suspense fallback={<PageFallback />}>
            <HelpCenterPage
              onOpenPortal={handleOpenPortal}
              onGoToChecker={handleScrollToChecker}
            />
          </Suspense>
        )}

        {activeTab === 'about' && (
          <Suspense fallback={<PageFallback />}>
            <AboutPage onLoadCase={handleLoadCase} />
          </Suspense>
        )}
      </main>

      <Footer onNavigate={navigateTo} onOpenPortal={handleOpenPortal} />

      <Suspense fallback={null}>
        {historyOpen && (
          <HistoryDrawer
            open={historyOpen}
            onClose={() => setHistoryOpen(false)}
            items={history}
            saveHistoryEnabled={saveHistoryEnabled}
            onToggleSaveHistory={setSaveHistoryEnabled}
            onSelect={handleLoadCase}
            onDeleteItem={(id) => setHistory((prev) => prev.filter((i) => i.id !== id))}
            onClearAll={() => {
              setHistory([]);
              notify('History cleared.');
            }}
          />
        )}
      </Suspense>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0B1F4D] text-white dark:bg-blue-600 text-xs font-semibold shadow-lg animate-reveal whitespace-nowrap"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
