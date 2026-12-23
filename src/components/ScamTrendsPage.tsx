import { ArrowUpRight, AlertTriangle, ShieldAlert, TrendingUp } from 'lucide-react';
import { analyseInput } from '../engine/analyser';

interface ScamTrendsPageProps {
  onLoadCase: (text: string) => void;
  onOpenDirectory: () => void;
}

interface TrendItem {
  rank: string;
  title: string;
  channel: string;
  impact: 'Critical' | 'High' | 'Rising';
  summary: string;
  redFlags: string[];
  sample: string;
}

const ACTIVE_TRENDS: TrendItem[] = [
  {
    rank: '01',
    title: 'Digital Arrest & Fake Police / CBI Calls',
    channel: 'WhatsApp Video · Phone',
    impact: 'Critical',
    summary:
      'Fraudsters pose as CBI, ED, TRAI, or Customs officers, claiming an illegal parcel or SIM is linked to your Aadhaar. They keep victims on video calls and demand a "refundable verification transfer".',
    redFlags: [
      'Threat of arrest warrant or FIR over WhatsApp/Skype',
      'Pressure to stay alone on continuous video call',
      'Demand to move funds to a "safe RBI account"',
    ],
    sample:
      'URGENT from Cyber Crime Cell / CBI: A parcel with drugs in your Aadhaar name was seized by Customs. Stay on WhatsApp video call for Digital Arrest verification or FIR will be filed in 2 hours. Transfer security deposit to rbi-verify@ybl immediately.',
  },
  {
    rank: '02',
    title: 'Bank KYC & Account Blocked SMS',
    channel: 'SMS · Phishing Links',
    impact: 'Critical',
    summary:
      'Messages claiming your SBI, HDFC, ICICI, or PAN KYC expires tonight, directing you to a lookalike domain (like .xyz or .top) or a malicious .apk file to steal OTPs and netbanking passwords.',
    redFlags: [
      'Generic 10-digit sender instead of official TRAI header',
      'Urgent 24-hour account suspension deadline',
      'Shortened or misspelled link outside .co.in / .bank domain',
    ],
    sample:
      'Dear customer, your SBI YONO account will be blocked today. Update PAN & KYC immediately to avoid suspension: https://sbi-kyc-update.xyz/verify',
  },
  {
    rank: '03',
    title: 'Electricity & FASTag Disconnection Threats',
    channel: 'SMS · WhatsApp',
    impact: 'High',
    summary:
      'Impersonates state power boards (BESCOM, MSEB, Tata Power, BSES) warning that power will be cut at 9:30 PM tonight unless you call a personal mobile number and install a remote-access APK.',
    redFlags: [
      'Night-time power cut deadline ("tonight 9:30 PM")',
      'Instructions to call a personal 10-digit officer number',
      'Requests to install AnyDesk, QuickSupport, or a bill APK',
    ],
    sample:
      'Dear consumer, your electricity power will be disconnected tonight at 9:30 PM from electricity office because your previous month bill was not updated. Please call electricity officer immediately at 9876543210.',
  },
  {
    rank: '04',
    title: 'UPI Collect & "Receive Money" QR Traps',
    channel: 'OLX · Facebook · WhatsApp',
    impact: 'High',
    summary:
      'Scammers pretending to be buyers or customer care send a UPI collect request or QR code and tell you to enter your UPI PIN to "receive" a refund or advance payment.',
    redFlags: [
      'Any request to scan a QR code to receive money',
      'Telling you to enter your UPI PIN for a refund/cashback',
      'Handle mimicking official brands like refund-help@ybl',
    ],
    sample:
      'I have sent Rs 12,000 advance for your sofa. Open your PhonePe/GPay and enter your UPI PIN to accept and receive the payment immediately: sofa-pay@ybl',
  },
  {
    rank: '05',
    title: 'Telegram Part-Time & Prepaid Task Scams',
    channel: 'WhatsApp · Telegram',
    impact: 'Rising',
    summary:
      'Starts with paying ₹150–₹500 for liking YouTube videos or rating hotels to build trust, then moves victims onto Telegram to deposit larger "prepaid tasks" that freeze when trying to withdraw.',
    redFlags: [
      'Unrealistic ₹3,000–₹8,000 daily pay for simple taps',
      'Moving chat from WhatsApp to Telegram task groups',
      'Asking for deposits to unlock frozen earnings',
    ],
    sample:
      'Part-time WFH job! Earn Rs 3000 to 6000 daily by just liking YouTube videos and rating Google Maps hotels. No experience needed. Join our Telegram channel to claim daily bonus: t.me/daily_task_pay99',
  },
  {
    rank: '06',
    title: 'Fake e-Challan & India Post Parcel APKs',
    channel: 'WhatsApp · SMS',
    impact: 'Rising',
    summary:
      'Forwards disguised as traffic e-Challans or failed India Post deliveries contain an Android .apk file instead of a government web page. Installing it steals SMS OTPs and banking credentials.',
    redFlags: [
      'Attachment or link ending in .apk',
      'Non-government domain instead of parivahan.gov.in',
      'Missing real vehicle number or consignment tracking ID',
    ],
    sample:
      'India Post: Your parcel could not be delivered due to incomplete address. Update address within 24 hrs or it will be returned: http://indiapost-track.top/update.apk',
  },
];

const IMPERSONATED_BRANDS = [
  { name: 'State Bank of India (SBI)', sector: 'Banking', tactic: 'YONO block & PAN KYC SMS', official: 'sbi.co.in' },
  { name: 'India Post', sector: 'Delivery', tactic: 'Incomplete address link & APK', official: 'indiapost.gov.in' },
  { name: 'Parivahan e-Challan', sector: 'Government', tactic: 'Fake traffic fine APK on WhatsApp', official: 'echallan.parivahan.gov.in' },
  { name: 'HDFC / ICICI / Axis', sector: 'Banking', tactic: 'Reward points expiring tonight', official: 'hdfcbank.com' },
  { name: 'CBI / Police / TRAI', sector: 'Authority', tactic: 'Digital arrest & SIM deactivation', official: 'cybercrime.gov.in' },
  { name: 'State Electricity Boards', sector: 'Utility', tactic: '9:30 PM power disconnection SMS', official: 'Discom official portal' },
  { name: 'PhonePe / GPay / Paytm', sector: 'Payments', tactic: 'Refund collect request & PIN trap', official: 'phonepe.com' },
  { name: 'FedEx / BlueDart', sector: 'Courier', tactic: 'Seized customs parcel fee demand', official: 'bluedart.com' },
];

export function ScamTrendsPage({ onLoadCase, onOpenDirectory }: ScamTrendsPageProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* Page Header */}
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 tracking-wide uppercase">
          Scam Trends in India
        </p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#0B1F4D] dark:text-white [text-wrap:balance]">
          How scammers are targeting everyday Indians right now
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
          Learn the exact scripts, spoofed domains, and urgency traps behind active fraud waves. Select any sample to run it through SafeIN immediately.
        </p>
      </div>

      {/* Key Pattern Summary Row (clean unboxed metrics, no pills) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-blue-100 dark:border-blue-900/50 py-7">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-400">
            <ShieldAlert className="w-4 h-4" />
            <span className="font-display font-extrabold text-2xl tabular-nums text-[#0B1F4D] dark:text-white">
              8 Categories
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Distinct Indian scam playbooks detected locally with tailored next steps.
          </p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-400">
            <AlertTriangle className="w-4 h-4" />
            <span className="font-display font-extrabold text-2xl tabular-nums text-[#0B1F4D] dark:text-white">
              .apk &amp; .xyz
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Top sideload and throwaway domain tactics seen in fake challan and KYC alerts.
          </p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-400">
            <TrendingUp className="w-4 h-4" />
            <span className="font-display font-extrabold text-2xl tabular-nums text-[#0B1F4D] dark:text-white">
              1930
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            National cybercrime helpline for freezing fraudulent transfers immediately.
          </p>
        </div>
      </div>

      {/* Active Threat Cards */}
      <section className="space-y-6">
        <h2 className="font-display font-bold text-2xl tracking-tight text-[#0B1F4D] dark:text-white">
          Top active fraud patterns
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ACTIVE_TRENDS.map((trend) => {
            const score = analyseInput(trend.sample).riskScore;
            return (
              <article
                key={trend.rank}
                className="flex flex-col justify-between p-6 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-white dark:bg-[#0D1833] shadow-card gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-[#1D4ED8] dark:text-blue-400">
                      {trend.rank}.
                    </span>
                    <span>{trend.channel}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        trend.impact === 'Critical'
                          ? 'text-red-600 dark:text-red-400 font-semibold'
                          : trend.impact === 'High'
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : 'text-[#1D4ED8] dark:text-blue-400 font-semibold'
                      }
                    >
                      {trend.impact} risk
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-[#0B1F4D] dark:text-white leading-snug">
                    {trend.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {trend.summary}
                  </p>

                  <ul className="space-y-1.5 pt-1">
                    {trend.redFlags.map((flag) => (
                      <li
                        key={flag}
                        className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2"
                      >
                        <span className="text-red-500 font-bold leading-4" aria-hidden="true">
                          ×
                        </span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-blue-900/40 flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400 tabular-nums">
                    Sample score {score}/100
                  </span>
                  <button
                    type="button"
                    onClick={() => onLoadCase(trend.sample)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 hover:bg-[#1D4ED8] hover:text-white dark:hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Inspect sample</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Most Impersonated Brands Table */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl tracking-tight text-[#0B1F4D] dark:text-white">
              Frequently impersonated Indian brands
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Always cross-check the web address against the real official domain before entering any details.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDirectory}
            className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open full Official Directory</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-white dark:bg-[#0D1833]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 dark:border-blue-900/40 bg-[#F8FAFF] dark:bg-[#09132B] text-xs font-semibold text-[#56698A] dark:text-slate-400">
                <th className="py-3.5 px-4">Organisation</th>
                <th className="py-3.5 px-4">Sector</th>
                <th className="py-3.5 px-4">Common fake lure</th>
                <th className="py-3.5 px-4">Official domain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-blue-900/30 text-sm">
              {IMPERSONATED_BRANDS.map((brand) => (
                <tr
                  key={brand.name}
                  className="hover:bg-blue-50/40 dark:hover:bg-blue-900/15 transition-colors"
                >
                  <td className="py-3.5 px-4 font-semibold text-[#0B1F4D] dark:text-white whitespace-nowrap">
                    {brand.name}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {brand.sector}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    {brand.tactic}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#1D4ED8] dark:text-blue-400 whitespace-nowrap">
                    {brand.official}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
