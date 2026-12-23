import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Globe, Landmark, Link2, Lock, ShieldCheck } from 'lucide-react';
import { TEST_CASES } from '../data/testCases';

interface SampleRow {
  id: string;
  label: string;
  text: string;
  score: number;
}

interface CheckerLandingSectionsProps {
  sampleRows: SampleRow[];
  onLoadCase: (text: string) => void;
  onOpenTrends: () => void;
  onOpenAbout: () => void;
  onOpenHelp: () => void;
  onScrollToChecker: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Paste or upload without opening',
    description:
      'Drop in any suspicious link, SMS, UPI ID, or attach a screenshot or QR code. You never need to click the risky link or sign up.',
  },
  {
    num: '02',
    title: 'Inspect real risk signals',
    description:
      'SafeIN reads QR codes and screenshots locally, flags Indian scam scripts, lookalike domains, and .apk traps — plus optional live DNS checks.',
  },
  {
    num: '03',
    title: 'Get a clear verdict & next steps',
    description:
      'See exactly which phrases triggered a warning, export a shareable report, and jump straight to official portals like NCRP 1930 or Chakshu.',
  },
];

const SIGNAL_CAPABILITIES = [
  {
    icon: Link2,
    title: 'Links, shorteners & APK files',
    description:
      'Flags suspicious TLDs (.xyz, .top, .click), IP-address URLs, punycode lookalikes, shortened redirects, and Android .apk sideload traps.',
  },
  {
    icon: ShieldCheck,
    title: 'UPI & payment manipulation',
    description:
      'Catches “enter UPI PIN to receive money” wording, refund collect traps, and suspicious payment handles posing as banks or support.',
  },
  {
    icon: Globe,
    title: 'Live DNS & domain age lookup',
    description:
      'When you click verify, SafeIN queries public DNS and ICANN RDAP records directly to spot brand-new domains created days ago.',
  },
  {
    icon: Landmark,
    title: 'Indian official directory',
    description:
      'Matches against curated official domains, TRAI headers, and 24×7 helplines for major Indian banks, utilities, couriers, and government portals.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How do I check if a website, message, or screenshot is a scam?',
    a: 'Copy the link or text message — or attach a screenshot or UPI QR code — into the box above. SafeIN runs locally, returns a 0–100 risk score, highlights the exact suspicious phrases, and explains why they matter.',
  },
  {
    q: 'Does SafeIN upload my private messages or screenshots?',
    a: 'No. Text checks, QR code decoding, and screenshot OCR run locally inside your browser. Nothing is stored on any server. Optional live DNS and domain-age lookups only run when you explicitly click Verify Domain.',
  },
  {
    q: 'Can SafeIN check government databases automatically?',
    a: 'Indian government portals (NCRP 1930, Sanchar Saathi Chakshu, RBI Sachet, SEBI, Parivahan) protect queries behind CAPTCHA or OTP and do not offer public browser APIs. Clicking any portal copies your detected item and opens the exact official page so you can paste and check safely.',
  },
  {
    q: 'Can a scam website still look professional?',
    a: 'Yes. Modern phishing kits clone real bank pages, logos, and HTTPS padlocks in minutes. Always inspect the exact root domain (for example sbi.co.in, not sbi-kyc-update.xyz) and check domain age before entering credentials.',
  },
  {
    q: 'What should I do if I already sent money or shared an OTP?',
    a: 'Act immediately: dial 1930 (National Cyber Crime Helpline), file your complaint on cybercrime.gov.in with the transaction UTR and screenshots, and block your card or UPI inside your official bank app.',
  },
  {
    q: 'Is SafeIN completely free to use?',
    a: 'Yes — free, open-source under the MIT Licence, with no ads, accounts, or paywalls.',
  },
];

export function CheckerLandingSections({
  sampleRows,
  onLoadCase,
  onOpenTrends,
  onOpenAbout,
  onOpenHelp,
  onScrollToChecker,
}: CheckerLandingSectionsProps) {
  const [openFaq, setOpenFaq] = useState<string | null>(FAQ_ITEMS[0].q);

  return (
    <div className="w-full">
      {/* 1. How It Works — Clean 3-column rhythm matching Scamwise */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-12">
          <h2 className="font-display font-extrabold text-3xl sm:text-[36px] tracking-tight text-[#0B1F4D] dark:text-white [text-wrap:balance]">
            How SafeIN works
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400">
            Three quiet steps to verify a suspicious message before you click, call, or pay.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-10">
          {HOW_IT_WORKS_STEPS.map((step, idx) => (
            <div key={step.num} className="space-y-3 text-center flex flex-col items-center">
              <span className="w-11 h-11 rounded-full bg-[#1D4ED8] text-white font-display font-bold text-lg inline-flex items-center justify-center shadow-sm tabular-nums">
                {idx + 1}
              </span>
              <h3 className="font-display font-bold text-xl text-[#0B1F4D] dark:text-white pt-1">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. What SafeIN Checks — Subtle ice-blue band */}
      <section className="w-full bg-[#F6F9FF] dark:bg-[#09132B] border-y border-blue-100/80 dark:border-blue-900/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display font-extrabold text-3xl sm:text-[34px] tracking-tight text-[#0B1F4D] dark:text-white [text-wrap:balance]">
                Built for how scams actually look in India
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400">
                Not just a static blocklist — calibrated across {TEST_CASES.length} real Indian scam and legitimate messages.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTrends}
              className="text-sm font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Scam Trends</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SIGNAL_CAPABILITIES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="p-6 rounded-2xl bg-white dark:bg-[#0D1833] border border-blue-100 dark:border-blue-900/40 space-y-2.5"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-[#1D4ED8] dark:text-blue-400">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <h3 className="font-display font-bold text-[17px] text-[#0B1F4D] dark:text-white pt-1">
                  {title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-blue-100/80 dark:border-blue-900/40 text-xs text-[#56698A] dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
              <span>Zero tracking · No account needed · Open-source heuristic engine</span>
            </span>
            <button
              type="button"
              onClick={onOpenAbout}
              className="font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
            >
              Inspect {TEST_CASES.length}-case benchmark →
            </button>
          </div>
        </div>
      </section>

      {/* 3. Try a real Indian example */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-blue-100 dark:border-blue-900/40">
          <div>
            <h2 className="font-display font-bold text-2xl tracking-tight text-[#0B1F4D] dark:text-white">
              Try a real Indian example
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              See how SafeIN scores both obvious scams and legitimate bank alerts.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAbout}
            className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>See all {TEST_CASES.length} tests</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-blue-900/30">
          {sampleRows.map((row) => {
            const scoreColor =
              row.score >= 60
                ? 'text-red-600 dark:text-red-400'
                : row.score >= 30
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400';
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => onLoadCase(row.text)}
                className="w-full text-left py-4 px-2 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 rounded-xl transition-colors flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#0B1F4D] dark:text-slate-100 truncate">
                    {row.label}
                  </div>
                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {row.text}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`font-mono text-xs font-bold tabular-nums ${scoreColor}`}>
                    {row.score}/100
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. FAQ Accordion — matching Scamwise's website-scam-checker FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="font-display font-extrabold text-3xl tracking-tight text-[#0B1F4D] dark:text-white">
            Frequently asked questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Already shared details or sent money?{' '}
            <button
              type="button"
              onClick={onOpenHelp}
              className="font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
            >
              Open our emergency recovery plan →
            </button>
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaq === item.q;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-blue-100 dark:border-blue-900/50 bg-white dark:bg-[#0D1833] px-5 transition-colors hover:border-blue-300 dark:hover:border-blue-700"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : item.q)}
                  aria-expanded={isOpen}
                  className="w-full py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="font-semibold text-[15px] text-[#0B1F4D] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors leading-snug">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-blue-900/40 pt-3">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Closing Conversion Band */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="rounded-3xl bg-[#0B1F4D] dark:bg-[#0E2457] px-6 sm:px-12 py-12 text-center space-y-5">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-white [text-wrap:balance]">
            Unsure about a link, text, or payment request?
          </h2>
          <p className="text-sm sm:text-[15px] text-blue-100/90 max-w-lg mx-auto">
            Run a private check in under a second before clicking anything or entering your UPI PIN.
          </p>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onScrollToChecker}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D4ED8] hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Run a free check</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenHelp}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-blue-300/40 text-white hover:bg-white/10 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>I got scammed</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
