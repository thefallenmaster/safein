import { useState } from 'react';
import { ArrowUpRight, ChevronDown, PhoneCall, ShieldAlert } from 'lucide-react';

interface HelpCenterPageProps {
  onOpenPortal: (url: string, name: string) => void;
  onGoToChecker: () => void;
}

type RecoveryChannel = 'upi' | 'card' | 'apk' | 'otp' | 'call';

const RECOVERY_PLANS: Record<
  RecoveryChannel,
  { label: string; headline: string; urgency: string; steps: { title: string; detail: string }[] }
> = {
  upi: {
    label: 'Paid via UPI',
    headline: 'Sent money through GPay, PhonePe, Paytm, or BHIM',
    urgency: 'Act within the first 2 hours to maximize freeze chances',
    steps: [
      {
        title: 'Call 1930 immediately',
        detail:
          'Dial the National Cyber Crime Helpline (1930) with the UTR / 12-digit transaction ID, date, amount, and receiver UPI ID so the lien can be placed before funds are withdrawn.',
      },
      {
        title: 'File a complaint on cybercrime.gov.in',
        detail:
          'Submit screenshots of the chat, UPI receipt, and suspect phone number. Save your acknowledgement number for bank follow-up.',
      },
      {
        title: 'Report inside your UPI app and bank',
        detail:
          'Open the transaction in PhonePe/GPay/Paytm, tap Report Fraud, and call your bank’s 24×7 fraud desk to dispute the transfer and obtain a complaint reference.',
      },
      {
        title: 'Beware of “recovery agent” scams',
        detail:
          'Nobody on Telegram, Instagram, or WhatsApp can recover stolen UPI funds for a fee. Only your bank, NPCI, and police cyber cell can act.',
      },
    ],
  },
  card: {
    label: 'Card / NetBanking',
    headline: 'Entered debit/credit card details or netbanking password',
    urgency: 'Freeze the card and rotate credentials right now',
    steps: [
      {
        title: 'Block the card and disable online/international usage',
        detail:
          'Use your bank’s official mobile app or helpline to permanently hotlist the card immediately. Do not just set a low limit.',
      },
      {
        title: 'Change your netbanking & email passwords',
        detail:
          'Update passwords from a clean device and turn off SIM/SMS forwarding if you suspect interception.',
      },
      {
        title: 'Report unauthorised transaction within 3 days',
        detail:
          'Under RBI zero/limited-liability rules, prompt reporting protects you from unauthorized card debits. Call 1930 and file at cybercrime.gov.in.',
      },
      {
        title: 'Keep dispute emails and SMS alerts',
        detail:
          'Save every alert, merchant name, and complaint ticket number in case your bank needs proof for chargeback.',
      },
    ],
  },
  apk: {
    label: 'Installed an APK',
    headline: 'Downloaded and opened a suspicious .apk file from WhatsApp or SMS',
    urgency: 'Disconnect from the internet first to stop live OTP theft',
    steps: [
      {
        title: 'Turn on Airplane Mode immediately',
        detail:
          'Cutting mobile data and Wi-Fi stops the malicious app from forwarding SMS OTPs or sending WhatsApp spam from your phone.',
      },
      {
        title: 'Uninstall the unknown app (and check Accessibility)',
        detail:
          'Go to Settings → Apps and remove the APK. Also revoke Accessibility, SMS, Notification Access, and Device Admin permissions from any unfamiliar app.',
      },
      {
        title: 'From another device, call your bank & change PINs',
        detail:
          'Do not type passwords on the infected phone. Change your netbanking, UPI, and email passwords using a trusted device.',
      },
      {
        title: 'Back up photos only & factory reset',
        detail:
          'Banking trojans often hide copies of themselves. Back up personal media (not APK files) and perform a clean factory reset.',
      },
    ],
  },
  otp: {
    label: 'Shared OTP / KYC',
    headline: 'Shared an OTP, Aadhaar, PAN, or video KYC selfie',
    urgency: 'Lock accounts and check SIM/credit activity',
    steps: [
      {
        title: 'Change passwords and log out all sessions',
        detail:
          'Check WhatsApp Linked Devices, Google account sessions, and banking app logged-in devices immediately.',
      },
      {
        title: 'Enable biometric / app-based 2FA & lock Aadhaar biometrics',
        detail:
          'Use the official mAadhaar app or myaadhaar.uidai.gov.in to lock your Aadhaar biometrics so they cannot be misused.',
      },
      {
        title: 'Check SIM numbers linked to your ID on TAFCOP',
        detail:
          'Visit Sanchar Saathi TAFCOP to confirm no unknown mobile numbers were registered using your leaked documents.',
      },
      {
        title: 'Report suspect callers on Chakshu',
        detail:
          'Submit the fraudster’s number on Sanchar Saathi Chakshu to help DoT disconnect their connection.',
      },
    ],
  },
  call: {
    label: 'Digital Arrest Call',
    headline: 'Received a threatening call claiming to be Police, CBI, or Customs',
    urgency: 'Hang up — Indian law enforcement never conducts video arrests',
    steps: [
      {
        title: 'Disconnect the call immediately',
        detail:
          'No police officer, CBI agent, ED official, or judge will ever ask you to stay on video call, isolate yourself, or pay bail/verification fees online.',
      },
      {
        title: 'Do not transfer money to any “safe RBI account”',
        detail:
          'Government agencies never hold personal funds in verification accounts. If you already transferred funds, dial 1930 right away.',
      },
      {
        title: 'Verify independently with local police',
        detail:
          'If unsure about any notice, visit your nearest police station in person with a trusted family member.',
      },
      {
        title: 'Report the caller number & screenshot',
        detail:
          'Log the phone number and WhatsApp profile on cybercrime.gov.in and Sanchar Saathi Chakshu.',
      },
    ],
  },
};

const GLOSSARY = [
  {
    term: 'Digital Arrest',
    definition:
      'A psychological coercion scam where callers impersonate police, CBI, or Customs on video calls and force victims to stay online and transfer money to "clear their name".',
  },
  {
    term: 'UPI Collect Trap',
    definition:
      'A payment request sent to your UPI app disguised as a refund or advance. Entering your UPI PIN always sends money out — you never need a PIN to receive money.',
  },
  {
    term: 'APK Sideloading',
    definition:
      'Installing an Android app file (.apk) directly from WhatsApp or an SMS link instead of the Google Play Store. Scam APKs impersonating India Post or e-Challan steal OTPs.',
  },
  {
    term: 'Smishing',
    definition:
      'Phishing delivered over SMS — commonly fake bank KYC, electricity disconnection, or reward point expiry messages containing shortened or lookalike links.',
  },
  {
    term: 'Typosquatting / Lookalike Domain',
    definition:
      'A fake website registered with a slightly altered brand name or unusual ending (such as sbi-kyc-update.xyz instead of sbi.co.in) designed to trick rushed readers.',
  },
  {
    term: 'Punycode Attack',
    definition:
      'Using lookalike foreign-language letters in a domain name (displayed technically as xn--...) so a fake address visually resembles a trusted bank or portal.',
  },
  {
    term: 'TRAI SMS Header',
    definition:
      'The 6-character sender code on genuine Indian business messages (such as VM-SBIBNK or AD-HDFCBK). Real banks never send urgent KYC links from random 10-digit numbers.',
  },
  {
    term: 'Recovery Scam',
    definition:
      'A second wave of fraud targeting victims who already lost money, promising guaranteed recovery via "cyber hackers" or lawyers in exchange for an upfront fee.',
  },
];

export function HelpCenterPage({ onOpenPortal, onGoToChecker }: HelpCenterPageProps) {
  const [channel, setChannel] = useState<RecoveryChannel>('upi');
  const [openGlossary, setOpenGlossary] = useState<string | null>(GLOSSARY[0].term);
  const current = RECOVERY_PLANS[channel];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* Header + Immediate Emergency Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 tracking-wide uppercase">
            Help Center
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#0B1F4D] dark:text-white [text-wrap:balance]">
            Already clicked a link or lost money? Act calmly and fast.
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Pick what happened below for a step-by-step response plan built for Indian banks, UPI apps, and cybercrime portals.
          </p>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#EEF3FE] dark:bg-[#0E1E44] border border-blue-200/70 dark:border-blue-800/50 space-y-4">
          <div className="flex items-center gap-2 text-[#0B1F4D] dark:text-white font-display font-bold text-base">
            <PhoneCall className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
            <span>Emergency Indian Helplines</span>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-blue-200/60 dark:border-blue-800/40">
              <span className="text-slate-700 dark:text-slate-300">Financial Fraud Helpline</span>
              <span className="font-mono font-bold text-[#1D4ED8] dark:text-blue-300 tabular-nums">
                1930
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-blue-200/60 dark:border-blue-800/40">
              <span className="text-slate-700 dark:text-slate-300">Official Reporting Portal</span>
              <button
                type="button"
                onClick={() => onOpenPortal('https://cybercrime.gov.in/', 'NCRP')}
                className="font-mono text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>cybercrime.gov.in</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-700 dark:text-slate-300">Report Scam Number / SMS</span>
              <button
                type="button"
                onClick={() => onOpenPortal('https://sancharsaathi.gov.in/sfc/', 'Chakshu')}
                className="font-mono text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Chakshu Portal</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Recovery Guide */}
      <section className="space-y-6">
        <div className="space-y-3">
          <h2 className="font-display font-bold text-2xl tracking-tight text-[#0B1F4D] dark:text-white">
            What happened?
          </h2>
          <div
            role="tablist"
            aria-label="Choose incident type"
            className="flex flex-wrap gap-2"
          >
            {(Object.keys(RECOVERY_PLANS) as RecoveryChannel[]).map((key) => {
              const active = key === channel;
              return (
                <button
                  key={key}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setChannel(key)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#F4F7FC] dark:bg-[#0D1833] text-[#0B1F4D] dark:text-slate-300 border border-blue-100 dark:border-blue-900/50 hover:border-[#1D4ED8]'
                  }`}
                >
                  {RECOVERY_PLANS[key].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-white dark:bg-[#0D1833] shadow-card space-y-6">
          <div className="space-y-1.5 pb-5 border-b border-slate-100 dark:border-blue-900/40">
            <h3 className="font-display font-bold text-xl text-[#0B1F4D] dark:text-white">
              {current.headline}
            </h3>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{current.urgency}</span>
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            {current.steps.map((step, idx) => (
              <li key={step.title} className="space-y-1.5">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#1D4ED8] dark:text-blue-400 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h4 className="font-semibold text-sm sm:text-[15px] text-[#0B1F4D] dark:text-white">
                    {step.title}
                  </h4>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-7">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>

          <div className="pt-4 border-t border-slate-100 dark:border-blue-900/40 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Want to inspect the exact message or link before filing a complaint?
            </span>
            <button
              type="button"
              onClick={onGoToChecker}
              className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Go to Scam Checker →
            </button>
          </div>
        </div>
      </section>

      {/* Glossary Section */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-2xl tracking-tight text-[#0B1F4D] dark:text-white">
            Fraud Glossary
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Plain-English explanations of common Indian scam tactics.
          </p>
        </div>

        <div className="divide-y divide-blue-100 dark:divide-blue-900/40 border-y border-blue-100 dark:border-blue-900/40">
          {GLOSSARY.map((item) => {
            const isOpen = openGlossary === item.term;
            return (
              <div key={item.term}>
                <button
                  type="button"
                  onClick={() => setOpenGlossary(isOpen ? null : item.term)}
                  aria-expanded={isOpen}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="font-semibold text-sm sm:text-[15px] text-[#0B1F4D] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors">
                    {item.term}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                    {item.definition}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
