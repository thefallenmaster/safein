import { ArrowUpRight } from 'lucide-react';
import { TEST_CASES } from '../data/testCases';

export type FooterTab = 'check' | 'directory' | 'trends' | 'help' | 'about';

interface FooterProps {
  onNavigate: (tab: FooterTab) => void;
  onOpenPortal: (url: string, name: string) => void;
}

export function Footer({ onNavigate, onOpenPortal }: FooterProps) {
  return (
    <footer className="bg-[#F6F9FF] dark:bg-[#09132B] border-t border-blue-100/80 dark:border-blue-900/40 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 pb-10 border-b border-blue-100 dark:border-blue-900/40">
          {/* Brand summary */}
          <div className="sm:col-span-2 md:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2">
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
              <span className="font-display font-extrabold text-xl tracking-tight text-[#0B1F4D] dark:text-white">
                Safe<span className="text-[#1D4ED8] dark:text-blue-400">IN</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Free, open-source UPI, SMS, WhatsApp, QR screenshot, and link scam checker for India. Everything runs privately inside your browser.
            </p>
            <p className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 font-mono tabular-nums">
              National Cyber Crime Helpline: 1930
            </p>
          </div>

          {/* Tools */}
          <div className="col-span-1 md:col-span-2 space-y-3 text-sm">
            <h3 className="font-semibold text-[#0B1F4D] dark:text-white">Tools</h3>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('check')}
                  className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  Scam Checker
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('directory')}
                  className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  Govt Directory
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer tabular-nums"
                >
                  Test Lab ({TEST_CASES.length})
                </button>
              </li>
            </ul>
          </div>

          {/* Learn */}
          <div className="col-span-1 md:col-span-2 space-y-3 text-sm">
            <h3 className="font-semibold text-[#0B1F4D] dark:text-white">Resources</h3>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('trends')}
                  className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  Scam Trends
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('help')}
                  className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  Help Center
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  About &amp; Privacy
                </button>
              </li>
            </ul>
          </div>

          {/* Official Portals */}
          <div className="col-span-2 md:col-span-3 space-y-3 text-sm">
            <h3 className="font-semibold text-[#0B1F4D] dark:text-white">Official Portals</h3>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPortal('https://cybercrime.gov.in/', 'NCRP')}
                  className="inline-flex items-center gap-1 hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <span>NCRP (cybercrime.gov.in)</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPortal('https://sancharsaathi.gov.in/sfc/', 'Sanchar Saathi')}
                  className="inline-flex items-center gap-1 hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <span>Sanchar Saathi Chakshu</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPortal('https://sachet.rbi.org.in/', 'RBI Sachet')}
                  className="inline-flex items-center gap-1 hover:text-[#1D4ED8] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <span>RBI Sachet</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#56698A] dark:text-slate-400">
          <span>SafeIN · Independent open-source tool (MIT Licence) · Not affiliated with any government agency.</span>
        </div>
      </div>
    </footer>
  );
}
