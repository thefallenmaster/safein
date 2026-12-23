import { lazy, Suspense } from 'react';
import { Code2, EyeOff, Globe, ShieldCheck } from 'lucide-react';
import { TEST_CASES } from '../data/testCases';

const TestLab = lazy(() => import('./TestLab').then((m) => ({ default: m.TestLab })));

interface AboutPageProps {
  onLoadCase: (text: string) => void;
}

const PRINCIPLES = [
  {
    icon: EyeOff,
    title: 'Zero uploads by default',
    description:
      'Every regex check, domain inspection, and score runs in your own browser tab. Your private texts, UPI IDs, and phone numbers never leave your device.',
  },
  {
    icon: Globe,
    title: 'Honest live verification',
    description:
      'Optional DNS and domain-age lookups query public Google DNS and ICANN RDAP servers only when you click Verify Domain. No fake backend claims.',
  },
  {
    icon: ShieldCheck,
    title: 'Built around India’s reality',
    description:
      'Calibrated on genuine bank OTPs, IRCTC/Income Tax links, and real Indian scams — from electricity disconnection SMS to digital arrest calls and .apk challans.',
  },
  {
    icon: Code2,
    title: 'Transparent & open-source',
    description:
      'No black-box guesses. SafeIN shows every exact phrase and rule that raised the risk score, and ships with a live 216-case benchmark you can run yourself.',
  },
];

export function AboutPage({ onLoadCase }: AboutPageProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* Mission Header */}
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 tracking-wide uppercase">
          About SafeIN
        </p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#0B1F4D] dark:text-white [text-wrap:balance]">
          A fast, private second opinion before you click or pay
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
          SafeIN is built so everyday families in India can inspect suspicious links, SMS messages, WhatsApp forwards, UPI payment requests, and QR screenshots in seconds — free, with no account, and without uploading sensitive data to another server.
        </p>
      </div>

      {/* Principles Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PRINCIPLES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="p-6 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-white dark:bg-[#0D1833] space-y-2.5 shadow-card"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-[#1D4ED8] dark:text-blue-400">
              <Icon className="w-4.5 h-4.5" />
            </div>
            <h2 className="font-display font-bold text-lg text-[#0B1F4D] dark:text-white pt-1">
              {title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {description}
            </p>
          </div>
        ))}
      </section>

      {/* Honest Data Boundary Note */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[#F6F9FF] dark:bg-[#09132B] border border-blue-100 dark:border-blue-900/40 space-y-3">
        <h2 className="font-display font-bold text-lg text-[#0B1F4D] dark:text-white">
          Important note on government databases
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
          SafeIN is an independent open-source project and is not affiliated with NCRP, DoT, RBI, SEBI, CERT-In, or any government body. Official Indian portals require CAPTCHA or OTP verification in your browser, so SafeIN copies the detected number, UPI ID, or link for you and opens the exact official portal rather than pretending to bypass their security.
        </p>
      </section>

      {/* Embedded Live Benchmark / Test Lab */}
      <section id="benchmark" className="space-y-4 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-2xl tracking-tight text-[#0B1F4D] dark:text-white">
            Verify our engine: {TEST_CASES.length}-case Test Lab
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Run every curated Indian scam and legitimate everyday message right inside your browser. Click any row to open it in the checker.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="p-8 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-white dark:bg-[#0D1833] h-48 animate-pulse" />
          }
        >
          <TestLab onLoadCase={onLoadCase} />
        </Suspense>
      </section>
    </div>
  );
}
