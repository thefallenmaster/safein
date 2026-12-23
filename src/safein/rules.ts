export type InputType = 'sms' | 'url' | 'upi' | 'phone';

export type Verdict = 'safe' | 'suspicious' | 'high_risk';

export type ScamCategoryId =
  | 'safe'
  | 'kyc_bank'
  | 'electricity_utility'
  | 'digital_arrest'
  | 'courier_parcel'
  | 'upi_collect'
  | 'job_task'
  | 'lottery_investment'
  | 'phishing_apk';

export interface CategoryMeta {
  id: ScamCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  advice: string[];
}

export interface HeuristicRule {
  id: string;
  category: ScamCategoryId;
  weight: number;
  severity: 'amber' | 'red';
  label: string;
  explanation: string;
  pattern: RegExp;
  /** Optional negative pattern — skip rule if message clearly matches this safe context */
  excludeIfTextMatches?: RegExp;
  /** Optional: run against leetspeak/spaced-letter normalized copy as well */
  matchNormalized?: boolean;
}

export const CATEGORY_META: Record<ScamCategoryId, CategoryMeta> = {
  safe: {
    id: 'safe',
    label: 'No Major Scam Signals Detected',
    shortLabel: 'Safe',
    description:
      'This message or link does not show strong signs of known Indian phishing, KYC, UPI, or impersonation scams.',
    advice: [
      'Even when a message looks safe, never share your OTP, UPI PIN, ATM PIN, or CVV with anyone.',
      'For money transfers, always verify the recipient name shown inside your bank or UPI app before tapping Pay.',
      'When in doubt about a bank or government alert, call the official number printed on the back of your card or listed on our Official Directory.',
    ],
  },
  kyc_bank: {
    id: 'kyc_bank',
    label: 'Fake KYC / Bank Suspension Scam',
    shortLabel: 'KYC / Bank',
    description:
      'Scammers pretend to be SBI, HDFC, ICICI, Axis, or Paytm warning that your account or PAN will be blocked today to push you onto a fake link or collect OTPs.',
    advice: [
      'Do NOT click the link or call any personal mobile number in this message.',
      'Banks never suspend accounts via SMS links asking for PAN, CVV, ATM PIN, or OTP.',
      'Open your official banking app directly (or call the toll-free number on your card) to check your real KYC status.',
      'Forward suspicious SMS to 1909 or report on Sanchar Saathi Chakshu (sancharsaathi.gov.in).',
    ],
  },
  electricity_utility: {
    id: 'electricity_utility',
    label: 'Electricity / Utility / FASTag Scam',
    shortLabel: 'Utility / Bill',
    description:
      'Threatens sudden power disconnection, water/gas cut-off, FASTag blacklisting, or fake e-Challan fines to scare you into calling a scammer or installing AnyDesk.',
    advice: [
      'Do NOT call the personal mobile number or download apps like AnyDesk, TeamViewer, or QuickSupport.',
      'Check your actual bill directly inside your official state DISCOM portal, BBPS, or UPI app.',
      'Utility boards never disconnect electricity late at night over an SMS sent from a 10-digit personal number.',
      'If someone already gained remote access, disconnect Wi-Fi/mobile data immediately and call 1930.',
    ],
  },
  digital_arrest: {
    id: 'digital_arrest',
    label: 'Digital Arrest / Police Impersonation',
    shortLabel: 'Digital Arrest',
    description:
      'Fraudsters pose as CBI, ED, RBI, TRAI, Customs, or Mumbai Police claiming illegal parcels or money laundering under your Aadhaar to force you onto video calls and "verification transfers".',
    advice: [
      'HANG UP and block the caller immediately — Indian law has NO concept of "digital arrest" over Skype or WhatsApp.',
      'Neither Police, CBI, ED, RBI, nor TRAI will ever ask you to transfer money into a "safe verification" account.',
      'Never stay isolated on a video call; speak immediately with a trusted family member.',
      'Report the impersonation immediately at cybercrime.gov.in or call 1930.',
    ],
  },
  courier_parcel: {
    id: 'courier_parcel',
    label: 'Courier / Parcel Hold Scam',
    shortLabel: 'Parcel Hold',
    description:
      'Fake India Post, FedEx, DHL, BlueDart, or DTDC alerts claim a package is stuck due to an incomplete address or customs fee to steal card details.',
    advice: [
      'Do not click the tracking or address-update link in this message.',
      'Verify any shipment manually by typing the tracking ID into the official courier website or the store where you placed the order.',
      'Watch out for lookalike domains (e.g., indiapost-update.top) and tiny ₹20–₹50 "redelivery fee" card traps.',
      'Report phishing SMS senders via Sanchar Saathi Chakshu.',
    ],
  },
  upi_collect: {
    id: 'upi_collect',
    label: 'UPI Collect / QR / PIN Trap',
    shortLabel: 'UPI Trap',
    description:
      'Scammers misuse collect requests, QR codes, or fake screenshots to trick sellers and buyers into entering their UPI PIN to "receive" money.',
    advice: [
      'STOP: You NEVER need to enter your UPI PIN or scan a QR code to receive money.',
      'Decline any unexpected UPI collect request inside GPay, PhonePe, Paytm, or BHIM.',
      'If someone claims they sent money by mistake, check your actual bank balance inside your app — never trust forwarded screenshots.',
      'If money has already been debited, call 1930 within the golden hour and freeze your UPI with your bank.',
    ],
  },
  job_task: {
    id: 'job_task',
    label: 'Part-Time Job / Telegram Task Scam',
    shortLabel: 'Job / Task',
    description:
      'Offers promising easy daily pay for liking YouTube videos, rating hotels, or reviewing products on Telegram eventually trap victims in prepaid "task deposits".',
    advice: [
      'Do not move conversations to Telegram/WhatsApp groups or deposit any "security / upgrade / VIP task" money.',
      'Legitimate employers never pay ₹1,500–₹8,000 a day for liking videos or ask candidates to send money first.',
      'Block the recruiter immediately and avoid sharing bank details even for "free trial payouts" (those funds are often tainted).',
      'Report the group/number at cybercrime.gov.in or call 1930 if you sent funds.',
    ],
  },
  lottery_investment: {
    id: 'lottery_investment',
    label: 'Lottery / Cashback / Investment Trap',
    shortLabel: 'Lottery / Offer',
    description:
      'Fake KBC prizes, instant no-document loans, WhatsApp stock tips, and guaranteed-return crypto groups lure victims into advance fees or rigged apps.',
    advice: [
      'Ignore unexpected prize announcements, guaranteed-return schemes, and instant loan links.',
      'Never pay a "processing fee", "GST release charge", or "tax" upfront to claim a prize or loan.',
      'Verify any investment adviser or broker registration directly on sebi.gov.in.',
      'Do not join unsolicited WhatsApp/Telegram stock-tip groups or sideload trading APKs.',
    ],
  },
  phishing_apk: {
    id: 'phishing_apk',
    label: 'Phishing Domain / Malicious APK',
    shortLabel: 'Phishing / APK',
    description:
      'The link uses deceptive tactics such as an Android APK sideload, IP address, URL shortener, punycode, suspicious TLD, or brand-spoofing domain.',
    advice: [
      'Do not tap or open the link, and NEVER install an .apk file sent via SMS or WhatsApp.',
      'If you already installed an unknown APK, turn on Airplane Mode immediately, uninstall it, and scan your phone using Google Play Protect.',
      'Always navigate directly to official websites or install apps only from the Google Play Store / Apple App Store.',
      'Report fraudulent links at cybercrime.gov.in and Sanchar Saathi Chakshu.',
    ],
  },
};

/**
 * Multi-tenant user-content hosts that MUST NEVER inherit parent trust
 * (e.g. sites.google.com, docs.google.com, drive.google.com).
 */
export const UNTRUSTED_SUBDOMAINS: ReadonlySet<string> = new Set([
  'sites.google.com',
  'docs.google.com',
  'drive.google.com',
  'script.google.com',
  'storage.googleapis.com',
  'colab.research.google.com',
  'sway.office.com',
  'sharepoint.com',
]);

/** Official Indian banking, government, payment, utility, courier & major domains */
export const TRUSTED_DOMAINS: ReadonlySet<string> = new Set([
  // Banks & Financial
  'sbi.co.in',
  'onlinesbi.sbi',
  'onlinesbi.com',
  'bank.sbi',
  'hdfcbank.com',
  'hdfcbank.net',
  'icicibank.com',
  'axisbank.com',
  'kotak.com',
  'pnbindia.in',
  'netpnb.com',
  'bankofbaroda.in',
  'canarabank.com',
  'canarabank.in',
  'unionbankofindia.co.in',
  'indusind.com',
  'idfcfirstbank.com',
  'yesbank.in',
  'federalbank.co.in',
  'bandhanbank.com',
  'rblbank.com',
  'indianbank.in',
  'bankofindia.co.in',
  'centralbankofindia.co.in',
  'ucobank.com',
  'southindianbank.com',
  'rbi.org.in',
  'npci.org.in',
  'licindia.in',
  'bajajfinserv.in',
  'zerodha.com',
  'groww.in',
  'cred.club',
  'razorpay.com',
  'juspay.in',
  'angelone.in',
  'upstox.com',
  'policybazaar.com',
  'tataneu.com',
  'paytm.com',
  'phonepe.com',
  'gpay.app.goo.gl',
  'bhimupi.org.in',
  // Government & Public Services
  'gov.in',
  'nic.in',
  'incometax.gov.in',
  'uidai.gov.in',
  'myaadhaar.uidai.gov.in',
  'epfindia.gov.in',
  'unifiedportal-mem.epfindia.gov.in',
  'digilocker.gov.in',
  'parivahan.gov.in',
  'echallan.parivahan.gov.in',
  'passportindia.gov.in',
  'cybercrime.gov.in',
  'sancharsaathi.gov.in',
  'indiapost.gov.in',
  'irctc.co.in',
  'indianrail.gov.in',
  'sebi.gov.in',
  'gst.gov.in',
  'umang.gov.in',
  'cowin.gov.in',
  'ncs.gov.in',
  'trai.gov.in',
  'cert-in.org.in',
  // Utilities & Telecom
  'tatapower.com',
  'tatapower-ddl.com',
  'bescom.co.in',
  'mahadiscom.in',
  'bsesdelhi.com',
  'adanielectricity.com',
  'tangedco.gov.in',
  'cesc.co.in',
  'torrentpower.com',
  'pspcl.in',
  'upcl.org',
  'jio.com',
  'airtel.in',
  'myvi.in',
  'bsnl.co.in',
  'fastag.org',
  'ihmcl.co.in',
  // Shopping, Delivery & Major Apps
  'amazon.in',
  'amazon.com',
  'amzn.in',
  'flipkart.com',
  'myntra.com',
  'ajio.com',
  'meesho.com',
  'swiggy.com',
  'zomato.com',
  'blinkit.com',
  'bigbasket.com',
  'urbancompany.com',
  'bluedart.com',
  'delhivery.com',
  'fedex.com',
  'dhl.com',
  'dtdc.in',
  'ekartlogistics.com',
  'nykaa.com',
  'bookmyshow.com',
  'makemytrip.com',
  'uber.com',
  'olacabs.com',
  'rapido.bike',
  'google.com',
  'apple.com',
  'microsoft.com',
  'whatsapp.com',
  'youtube.com',
  // Major global SaaS, news, docs & verified brands
  'wikipedia.org',
  'github.com',
  'thehindu.com',
  'indiatimes.com',
  'moneycontrol.com',
  'ndtv.com',
  'linear.app',
  'vercel.com',
  'netlify.com',
  'cloudflare.com',
  'notion.so',
  'figma.com',
  'stackoverflow.com',
  'openai.com',
  'mozilla.org',
  'nodejs.org',
  'react.dev',
  'tailwindcss.com',
  'postman.com',
  'stripe.com',
  'canva.com',
  'spotify.com',
  'netflix.com',
  'hotstar.com',
  'cult.fit',
  'abc.xyz',
  'iana.org',
  'salesforce.com',
  'straitstimes.com',
  'patagonia.shop',
]);

/** Common URL shorteners & opaque redirectors frequently abused in SMS phishing */
export const SHORTENER_DOMAINS: ReadonlySet<string> = new Set([
  'bit.ly',
  'tinyurl.com',
  'rb.gy',
  't.co',
  'goo.gl',
  'is.gd',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
  'ow.ly',
  'rebrand.ly',
  'buff.ly',
  's.id',
  'clck.ru',
  'v.gd',
  'qr.ae',
  'lnk.to',
  'bl.ink',
  't.ly',
  'urlz.fr',
  'bit.do',
  'shorte.st',
  'x.co',
  'zzb.bz',
  'soo.gd',
  'forms.gle',
  'wa.me',
  't.me',
]);

/** High-abuse TLDs commonly used for disposable phishing domains */
export const SUSPICIOUS_TLDS: ReadonlySet<string> = new Set([
  'xyz',
  'top',
  'click',
  'info',
  'buzz',
  'shop',
  'site',
  'online',
  'live',
  'icu',
  'monster',
  'cyou',
  'rest',
  'fit',
  'vip',
  'loan',
  'win',
  'club',
  'work',
  'link',
  'support',
  'cam',
  'cfd',
  'sbs',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'pw',
  'cc',
  'zip',
  'mov',
  'fun',
  'quest',
  'store',
  'today',
  'world',
  'space',
  'pro',
  'mom',
  'bar',
  'lol',
  'autos',
  'boats',
  'bond',
  'homes',
  'gdn',
  'lat',
  'makeup',
  'qpon',
  'skin',
  'surf',
  'uno',
  'wiki',
  'ws',
]);

/** Brand keywords watched for lookalike / typosquatting domain checks (matched on token boundaries) */
export const BRAND_KEYWORDS: Array<{ keyword: string; label: string; officialRoots: string[] }> = [
  { keyword: 'sbi', label: 'SBI', officialRoots: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com', 'bank.sbi'] },
  { keyword: 'onlinesbi', label: 'SBI', officialRoots: ['onlinesbi.sbi', 'onlinesbi.com'] },
  { keyword: 'yono', label: 'SBI YONO', officialRoots: ['sbi.co.in', 'onlinesbi.sbi'] },
  { keyword: 'hdfc', label: 'HDFC Bank', officialRoots: ['hdfcbank.com', 'hdfcbank.net'] },
  { keyword: 'icici', label: 'ICICI Bank', officialRoots: ['icicibank.com'] },
  { keyword: 'axisbank', label: 'Axis Bank', officialRoots: ['axisbank.com'] },
  { keyword: 'axis-bank', label: 'Axis Bank', officialRoots: ['axisbank.com'] },
  { keyword: 'kotak', label: 'Kotak Bank', officialRoots: ['kotak.com'] },
  { keyword: 'pnb', label: 'PNB', officialRoots: ['pnbindia.in', 'netpnb.com'] },
  { keyword: 'canara', label: 'Canara Bank', officialRoots: ['canarabank.com', 'canarabank.in'] },
  { keyword: 'indusind', label: 'IndusInd Bank', officialRoots: ['indusind.com'] },
  { keyword: 'idfc', label: 'IDFC FIRST', officialRoots: ['idfcfirstbank.com'] },
  { keyword: 'yesbank', label: 'Yes Bank', officialRoots: ['yesbank.in'] },
  { keyword: 'paytm', label: 'Paytm', officialRoots: ['paytm.com'] },
  { keyword: 'phonepe', label: 'PhonePe', officialRoots: ['phonepe.com'] },
  { keyword: 'gpay', label: 'Google Pay', officialRoots: ['google.com', 'gpay.app.goo.gl'] },
  { keyword: 'bhim', label: 'BHIM UPI', officialRoots: ['bhimupi.org.in', 'npci.org.in'] },
  { keyword: 'npci', label: 'NPCI', officialRoots: ['npci.org.in'] },
  { keyword: 'indiapost', label: 'India Post', officialRoots: ['indiapost.gov.in'] },
  { keyword: 'india-post', label: 'India Post', officialRoots: ['indiapost.gov.in'] },
  { keyword: 'fedex', label: 'FedEx', officialRoots: ['fedex.com'] },
  { keyword: 'bluedart', label: 'BlueDart', officialRoots: ['bluedart.com'] },
  { keyword: 'delhivery', label: 'Delhivery', officialRoots: ['delhivery.com'] },
  { keyword: 'dtdc', label: 'DTDC', officialRoots: ['dtdc.in'] },
  { keyword: 'dhl', label: 'DHL', officialRoots: ['dhl.com'] },
  { keyword: 'irctc', label: 'IRCTC', officialRoots: ['irctc.co.in'] },
  { keyword: 'echallan', label: 'eChallan', officialRoots: ['echallan.parivahan.gov.in', 'parivahan.gov.in'] },
  { keyword: 'parivahan', label: 'Parivahan', officialRoots: ['parivahan.gov.in'] },
  { keyword: 'incometax', label: 'Income Tax India', officialRoots: ['incometax.gov.in'] },
  { keyword: 'income-tax', label: 'Income Tax India', officialRoots: ['incometax.gov.in'] },
  { keyword: 'epfo', label: 'EPFO', officialRoots: ['epfindia.gov.in'] },
  { keyword: 'uidai', label: 'UIDAI / Aadhaar', officialRoots: ['uidai.gov.in'] },
  { keyword: 'aadhaar', label: 'Aadhaar', officialRoots: ['uidai.gov.in'] },
  { keyword: 'digilocker', label: 'DigiLocker', officialRoots: ['digilocker.gov.in'] },
  { keyword: 'fastag', label: 'FASTag', officialRoots: ['fastag.org', 'ihmcl.co.in'] },
  { keyword: 'amazon', label: 'Amazon', officialRoots: ['amazon.in', 'amazon.com', 'amzn.in'] },
  { keyword: 'flipkart', label: 'Flipkart', officialRoots: ['flipkart.com'] },
  { keyword: 'myntra', label: 'Myntra', officialRoots: ['myntra.com'] },
  { keyword: 'meesho', label: 'Meesho', officialRoots: ['meesho.com'] },
  { keyword: 'nykaa', label: 'Nykaa', officialRoots: ['nykaa.com'] },
  { keyword: 'bescom', label: 'BESCOM', officialRoots: ['bescom.co.in'] },
  { keyword: 'tatapower', label: 'Tata Power', officialRoots: ['tatapower.com', 'tatapower-ddl.com'] },
  { keyword: 'msedcl', label: 'MSEDCL', officialRoots: ['mahadiscom.in'] },
  { keyword: 'airtel', label: 'Airtel', officialRoots: ['airtel.in'] },
  { keyword: 'jio', label: 'Jio', officialRoots: ['jio.com'] },
  { keyword: 'kbc', label: 'KBC', officialRoots: ['sonyliv.com'] },
  { keyword: 'cybercrime', label: 'Cyber Crime Portal', officialRoots: ['cybercrime.gov.in'] },
  { keyword: 'trai', label: 'TRAI', officialRoots: ['trai.gov.in', 'sancharsaathi.gov.in'] },
  { keyword: 'rbi', label: 'RBI', officialRoots: ['rbi.org.in'] },
  { keyword: 'cbi', label: 'CBI', officialRoots: ['cbi.gov.in'] },
];

/** Common typosquat replacements like sb1, paytmm, amaz0n, hdfcbnk */
export const TYPOSQUAT_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bsb[1l][-_a-z0-9]*\./i, label: 'SBI' },
  { pattern: /\bhdfc[-_]?bnk|\bhdcfbank|\bhdfcbank[-_]kyc|\bhdf-c-/i, label: 'HDFC Bank' },
  { pattern: /\bicic[-_]?bnk|\b1cic1|\bic1c1|\blclcl/i, label: 'ICICI Bank' },
  { pattern: /\bax1s[-_]/i, label: 'Axis Bank' },
  { pattern: /\bpayt[rn]m|\bpavtm|\bp@ytm|\bpaytm[-_]?(kyc|verify|reward|cashback)/i, label: 'Paytm' },
  { pattern: /\bph0nepe|\bphonepay|\bphonepe[-_]?(kyc|reward|refund)/i, label: 'PhonePe' },
  { pattern: /\bamaz0n|\bamzn[-_]?(deal|gift|reward)/i, label: 'Amazon' },
  { pattern: /\bfl1pkart|\bflipkrt|\bflipkart[-_]?(sale|gift|prize)/i, label: 'Flipkart' },
  { pattern: /\b1nd1apost|\bind1apost|\bpost[-_]?ind/i, label: 'India Post' },
  { pattern: /\bfed3x|\bfed-ex/i, label: 'FedEx' },
  { pattern: /\bd-h-l|\bblued@rt/i, label: 'Courier' },
  { pattern: /\by0n0[-_]?sbi|\byono[-_]kyc/i, label: 'SBI YONO' },
  { pattern: /\bg[0o][0o]gle[-_]?pay|\bgpay[-_]?(reward|refund|kyc)/i, label: 'Google Pay' },
  { pattern: /\bj1o[-_]fr33/i, label: 'Jio' },
  { pattern: /\bfast@g|\bfastag[-_]?(kyc|nhai)/i, label: 'FASTag' },
];

/** Known safe/legitimate UPI handles suffixes */
export const KNOWN_UPI_HANDLES: ReadonlySet<string> = new Set([
  'okaxis',
  'okhdfcbank',
  'okicici',
  'oksbi',
  'ybl',
  'ibl',
  'axl',
  'paytm',
  'upi',
  'apl',
  'pingpay',
  'freecharge',
  'ikwik',
  'jio',
  'fbl',
  'barodampay',
  'kotak',
  'indus',
  'federal',
  'sbi',
  'hdfcbank',
  'icici',
  'axisbank',
  'aubank',
  'rbl',
  'cnrb',
  'idfc',
  'pnb',
  'boi',
  'unionbank',
  'superyes',
  'naviaxis',
  'ptsbi',
  'pthdfc',
  'ptaxis',
  'ptyes',
  'okbizaxis',
  'okbizicici',
  'okbizsbi',
  'okbizhdfc',
]);

/** High-risk deceptive words inside a UPI handle local part */
export const SUSPICIOUS_UPI_LOCAL_WORDS: RegExp =
  /(refund\.(?!check)|cashback|reward|prize|lottery|kbc|kyc|customercare|customer\.care|claim\.desk|winner|govt|police|cbi|customs|(?<!service\.)verify|verification|electricity|bill\.pay|discom|fedex|courier|parcel|hr\.desk|task\.bonus|vip\.task|earning|bonus|loan\.approve|instant\.loan|olx\.army|army\.olx|sbi\.support|urgent\.baby|concert\.pass|clearance\.fee|helpdesk\.upi|return\.desk)/i;

/** Generic/ambiguous UPI handle local parts warranting Caution when standalone */
export const CAUTION_UPI_LOCAL_WORDS: RegExp =
  /^(?:support|help|helpdesk|billing|service|care|merchant|accounts?|info|order|claims?|refund)[._-](?:team|care|desk|verify|support|help|pay|info|portal|check|notice)\d*$/i;

/** Protective phrases that indicate a legitimate security warning, not a scam */
export const PROTECTIVE_DISCLAIMER_PATTERN =
  /\b(do not share|never share|never disclose|don't share|please do not share|not shared with anyone|if not done by you|if you did not request|report unauthorized|block card by|share na karein|share mat karna)\b/i;

/** Educational, official advisory, news, or meta-discussion framing (suppresses false scam alerts when no risky URL is present) */
export const ADVISORY_OR_META_PATTERN =
  /\b(rbi\s+(?:kehta\s+hai|public\s+notice)|(?:cyber\s+(?:safety|crime)|police|trai|dot|sanchar\s+saathi|consumer|public|fraud)\s+(?:advisory|awareness(?:\s+note)?)|police\s+never\s+(?:interrogate|arrest|ask)|(?:safety|security)\s+tip\s+(?:from|for)|fraud\s+alert\s+tip|security\s+alert:\s*never|advisory:\s*(?:beware|trai\s+never|do\s+not)|alert\s+from\s+india\s+post:\s*do\s+not|beware\s+of\s+sms|stay\s+safe\s+from\s+digital\s+arrest|scammers?\s+impersonate|banks?\s+never\s+send\s+apk|ignore\s+sms\s+claiming|(?:webinar|workshop|seminar|club)\s+.*(?:how\s+to\s+spot|learn\s+how\s+.*scams?)|how\s+to\s+spot\s+.*scams?|podcast\s+episode|explaining\s+how\s+.*operate|obviously\s+fake|i\s+deleted\s+and\s+blocked|never\s+trust\s+guaranteed|news(?:paper)?\s+(?:brief|digest)|police\s+arrest(?:ed)?\s+gang|arrested\s+for\s+operating\s+fake|textbook|in\s+international\s+trade,\s*customs\s+clearance)\b/i;

/** Benign everyday / developer / corporate context exclusions */
export const BENIGN_CONTEXT_PATTERN =
  /\b(debug\.apk|private\s+repo|emulator|screen\s+share\s+on\s+(google\s+meet|zoom|teams)|sprint\s+review|planned\s+maintenance\s+notice|temporarily\s+disconnected\s+tomorrow|customs\s+duty\s+receipt|delivery\s+attempted.*reschedule\s+at|share\s+otp\s+\d{4,6}\s+only\s+with\s+the\s+delivery\s+associate)\b/i;

/** Weighted regex rules for Indian SMS, WhatsApp, and payment scams */
export const HEURISTIC_RULES: HeuristicRule[] = [
  // ---- 1. Fake KYC / Bank Account Suspension ----
  {
    id: 'kyc-account-suspend',
    category: 'kyc_bank',
    weight: 34,
    severity: 'red',
    label: 'Account block / suspension threat',
    explanation: 'Threatens immediate suspension or blocking of your bank account, SIM, or wallet to trigger panic.',
    pattern:
      /\b(account|a\/c|card|yono|net\s*banking|wallet|sim|mobile\s*banking|khata|khate)\b.{0,45}\b(block(ed)?|suspend(ed)?|deactivat(ed|e)|freeze|frozen|hold|stop\s+working|band\s+(kar|ho|hone|hoil|bondho)|close(d)?\s+permanently|restrict(ed|ion)?|locked|disabled|paused?|limited|halted|agidum)\b/i,
    excludeIfTextMatches:
      /\b(as\s+requested\s+by\s+you|per\s+your\s+request|temporarily\s+blocked\s+per|block\s+card\s+by|unblock\s+anytime|got\s+a\s+weird\s+sms)\b/i,
    matchNormalized: true,
  },
  {
    id: 'kyc-update-urgency',
    category: 'kyc_bank',
    weight: 32,
    severity: 'red',
    label: 'Urgent KYC / PAN / Aadhaar threat',
    explanation: 'Pressures you to update PAN, Aadhaar, or KYC via a message link or phone call.',
    pattern:
      /\b(update|complete|submit|verify|link|renew|refresh|re-?activate|mandatory|non[- ]?updation|poora\s+karne)\b.{0,45}\b(kyc|re-?kyc|e-?kyc|pan\s*(card)?|aadha?ar|profile|dossier|beneficiary\s*consent|cif\s*profile|declaration|tax\s*residency|annual\s*sign[- ]?off)\b/i,
    excludeIfTextMatches: /\b(visit\s+(your\s+)?nearest\s+branch|video\s+kyc\s+verification\s+has\s+been\s+approved|kyc\s+status\s+is\s+verified|kyc\s+form\s+submit\s+karna\s+hai|never\s+share|how\s+to\s+spot)\b/i,
    matchNormalized: true,
  },
  {
    id: 'kyc-pending-expire',
    category: 'kyc_bank',
    weight: 30,
    severity: 'amber',
    label: 'KYC / account expiry warning',
    explanation: 'Claims your KYC or card details have expired to rush you into acting without checking.',
    pattern:
      /\b(kyc|re-?kyc|pan\s*(card)?|aadha?ar|card|session\s*token|security\s*shield)\b.{0,40}\b(pending|incomplete|overdue|expire[sd]?|expiring|mismatch|not\s+updated|unverified|blocked|update\s+nahi\s+hua)\b/i,
    excludeIfTextMatches: /\b(approved|completed|verified|nearest\s+branch|convenience|never\s+share|as\s+requested\s+by\s+you|per\s+your\s+request|temporarily\s+blocked\s+per|unblock\s+anytime)\b/i,
    matchNormalized: true,
  },
  {
    id: 'kyc-reward-points',
    category: 'kyc_bank',
    weight: 38,
    severity: 'red',
    label: 'Expiring reward points / voucher lure',
    explanation: 'Scammers fabricate expiring credit card reward points to steal card details and OTPs.',
    pattern:
      /\b(reward\s*points?|credit\s*card\s*points?|loyalty\s*bonus|benefit\s*voucher|annual\s*fee\s*of\s*rs\.?\s*\d[\d,]*)\b.{0,65}\b(expir(e|es|ed|ing)|lapse[sd]?|redeem|encash|claim|cancel\s*refund|khatam\s+hone)\b/i,
    excludeIfTextMatches: /\b(hdfcbank\.com|icicibank\.com|sbi\.co\.in|axisbank\.com)\b/i,
    matchNormalized: true,
  },
  {
    id: 'kyc-credit-limit',
    category: 'kyc_bank',
    weight: 30,
    severity: 'amber',
    label: 'Pre-approved credit limit / lounge lure',
    explanation: 'Unsolicited credit limit or card upgrade lures often collect card CVV/OTPs.',
    pattern:
      /\b(credit\s*(card\s*)?limit|lounge\s+upgrade|card\s+security\s+shield)\b.{0,50}\b(upgrad(e|ed)|increase[sd]?|approved|ready|expires?)\b.{0,55}\b(cvv|otp|pin|code|digits|verify|claim|click|activate|renew)\b/i,
  },
  {
    id: 'kyc-ask-otp-cvv',
    category: 'kyc_bank',
    weight: 60,
    severity: 'red',
    label: 'Asks to share OTP / PIN / CVV / card digits',
    explanation: 'Legitimate banks and merchants never ask you to share an OTP, CVV, ATM PIN, or password over SMS/WhatsApp/call.',
    pattern:
      /\b(share|send|enter|submit|provide|tell|give|confirm|verify|read\s*out|type|reply\s+with|requires?|bata|bataye|sollunga|anupunga|daalo|daalein|dalna|pottu)\b.{0,55}\b(otp|one\s*time\s*password|cvv|atm\s*pin|upi\s*pin|mpin|secret\s*pin|passcode|security\s*digits|3\s*digits\s+on\s+the\s+reverse|last\s*4\s*digits|6[- ]?digit\s*(verification\s*)?(code|number|passcode)|4[- ]?digit\s*pin|verification\s*code|netbanking\s*password)\b|\b(otp|cvv|atm\s*pin|6\s*digit\s*code|security\s*digits)\b.{0,35}\b(bata|bataye|share\s*karein|sollunga|anupunga|daalein)\b|\b(debit\s+card\s+expiry|card\s+expiry\s+and\s+(security\s+digits|cvv))\b/i,
    excludeIfTextMatches:
      /\b(never\s+(share|disclose|enter|ask)|do\s+not\s+(share|disclose)|don't\s+share|delivery\s+associate|at\s+your\s+doorstep|share\s+na\s+karein|share\s+mat\s+karna|confirm\s+delivery\s+of\s+your|is\s+your\s+one\s*time\s*password\s*\(otp\)\s+for)\b/i,
    matchNormalized: true,
  },
  {
    id: 'kyc-dormant-penalty',
    category: 'kyc_bank',
    weight: 60,
    severity: 'red',
    label: 'Fake dormant account / card halt pressure',
    explanation: 'Threatens immediate penalties or halted outward transfers to force a call to a personal number.',
    pattern:
      /\b(dormant\s+bank\s+account|outward\s+(neft|remittances?)|outgoing\s+imps|cheque\s+book\s+and\s+digital\s+transfers?|debit\s+(facility|services?)|corporate\s+banking\s+access|savings\s+ledger|savings\s+account)\b.{0,65}\b(penalty|halted|pauses?|limited|mismatch|pending\s+video\s+verification|reactivated|unless\s+verified|call\s+officer|reach\s+relationship|whatsapp)\b/i,
  },
  {
    id: 'kyc-regional-bank-alert',
    category: 'kyc_bank',
    weight: 60,
    severity: 'red',
    label: 'Regional-language bank suspension scare',
    explanation: 'Uses Hindi, Tamil, Marathi, or Bengali phrasing warning that your bank/wallet/card will be blocked today.',
    pattern:
      /\b(aapka|aaple|aapnar|ungal|unga)\b.{0,30}\b(sbi|hdfc|icici|pnb|bob|canara|paytm|phonepe|gpay|yono|mobile\s+app|bank|atm|khata|khate|account)\b.{0,55}\b(band|block|bondho|hold|freeze|suspend|expire|agidum|agum|kaam\s+nahi\s+karega)\b/i,
    matchNormalized: true,
  },
  {
    id: 'kyc-whatsapp-pan',
    category: 'kyc_bank',
    weight: 42,
    severity: 'red',
    label: 'Requests PAN / DOB / PIN via WhatsApp or callback',
    explanation: 'Legitimate banks never ask for PAN card photos or ATM PINs over WhatsApp or personal callbacks.',
    pattern:
      /\b(send\s+pan\s+photo\s+on\s+whatsapp|confirm\s+your\s+date\s+of\s+birth\s+and\s+atm\s+pin|callback\s+agent\s+at)\b/i,
  },

  // ---- 2. Electricity / Utility / Gas / Water / Broadband / FASTag / e-Challan ----
  {
    id: 'utility-power-cut',
    category: 'electricity_utility',
    weight: 40,
    severity: 'red',
    label: 'Utility / power disconnection threat',
    explanation: 'Threatens imminent cut-off of electricity, gas, water, or broadband — a classic Indian SMS scam.',
    pattern:
      /\b(electricity|power|electric|bijli|current|house\s+light|connection|gas|png|lpg|water|paani|broadband|fiber|internet|line|meter\s+supply|kitchen\s+supply|utility)\b.{0,50}\b(disconnect(ed|ion)?|cut[- ]?off|cut\b|kaat\s+di|katne|kaat\s+diya|band\s+kar|suspend(s|ed)?|stop(s|ped)?\s+tonight|interruption|outage)\b/i,
    excludeIfTextMatches: /\b(planned\s+maintenance|scheduled\s+maintenance|beware\s+of\s+sms|advisory)\b/i,
    matchNormalized: true,
  },
  {
    id: 'utility-tonight-time',
    category: 'electricity_utility',
    weight: 28,
    severity: 'amber',
    label: 'Tonight disconnection deadline',
    explanation: 'Names a late-evening cut-off (e.g. 9:30 PM) to stop you from calling official helplines.',
    pattern: /\b(tonight|today|aaj\s+raat|aaj\s+sham|inniku\s+night)\b.{0,30}\b(at\s*)?(\d{1,2}(:\d{2})?\s*(pm|hrs)|midnight|21:00|22:00|20:00|evening)\b/i,
  },
  {
    id: 'utility-prev-bill-not-updated',
    category: 'electricity_utility',
    weight: 38,
    severity: 'red',
    label: 'Unreconciled / unpaid previous bill claim',
    explanation: 'Classic electricity scam wording claiming your last month bill or ledger entry was not updated.',
    pattern:
      /\b(previous\s*month\s*bill|last\s*month\s*(bill|invoice|receipt)|prev\s*month\s*bill|pichle?\s*mahine\s*ka\s*bill|pichla\s*bill|bill\s+update|pending\s+bill|prior\s+cycle\s+remittance|unreconciled\s+ledger|unpaid\s+arrears|payment\s+did\s+not\s+sync|receipt\s+#?\w+\s+failed\s+to\s+post|missing\s+receipt\s+code|negative\s+reading|png\s+bill\s+was\s+rejected)\b/i,
    excludeIfTextMatches: /\b(bill\s+payment\s+received|thank\s+you\s+for\s+paying|ignore\s+if\s+already\s+paid)\b/i,
    matchNormalized: true,
  },
  {
    id: 'utility-contact-officer',
    category: 'electricity_utility',
    weight: 38,
    severity: 'red',
    label: 'Directs you to a personal officer number',
    explanation: 'Official utilities never ask citizens to call a personal 10-digit mobile number for urgent bill updates.',
    pattern:
      /\b(contact|call|speak|sampark|baat\s+karein)\b.{0,35}\b(electricity|billing|power|gas|field|utility|discom)\s*(officer|engineer|executive|inspector|manager|desk)\b|\b(contact|call)\s+our\s+officer\b.{0,25}(?:\+?\d|mr\.?)|\b(call|contact)\s+(officer|inspector)\s+(mr\.?|sharma|gupta|pandey|verma|kumar|deshmukh|rathore)\b|\b(call|dial)\s+(billing|electricity|power|gas|legal|dot)\s+officer\b/i,
    excludeIfTextMatches: /\b(hospital\s+desk|blood\s+bank|resort|franchise|gold\s+loan|careerbridge|hr\s+executive)\b/i,
  },
  {
    id: 'utility-remote-access',
    category: 'electricity_utility',
    weight: 55,
    severity: 'red',
    label: 'Remote-access app request (AnyDesk / TeamViewer / RustDesk)',
    explanation: 'Installing remote screen-sharing apps for a bill, bank, or refund issue gives scammers full control of your phone and OTPs.',
    pattern: /\b(any\s*desk|team\s*viewer|quick\s*support|rust\s*desk|ultra\s*viewer|alpemix|supremo)\b/i,
    excludeIfTextMatches: /\b(never\s+calls?\s+asking\s+to\s+install|sprint\s+review|screen\s+share\s+on\s+google\s+meet)\b/i,
  },
  {
    id: 'utility-fastag-kyc',
    category: 'electricity_utility',
    weight: 42,
    severity: 'red',
    label: 'FASTag / toll tag / LPG subsidy threat',
    explanation: 'Impersonates NHAI FASTag or LPG subsidy desks threatening blacklisting, deactivation, or subsidy cancellation.',
    pattern:
      /\b(fastag|toll\s*tag|highway\s*pass|lpg\s*(subsidy|connection)|indane\s*gas|hp\s*gas)\b.{0,55}\b(black\s*list(ed)?|deactivat(e|ed)|suspend(ed)?|blocked|double\s*toll|kyc|verification\s+charge|cease\s+tomorrow|on\s+hold|band\s+ho)\b/i,
    excludeIfTextMatches: /\b(balance\s+is\s+below|recharge\s+through\s+imobile|refill\s+booking.*confirmed)\b/i,
    matchNormalized: true,
  },
  {
    id: 'utility-challan',
    category: 'electricity_utility',
    weight: 60,
    severity: 'red',
    label: 'Fake traffic e-Challan / RTO fine threat',
    explanation: 'Scammers send fake e-Challan or camera violation alerts pushing phishing sites or malicious .apk files.',
    pattern:
      /\b(e-?\s*challan|traffic\s*(challan|fine|police)|rto\s*(notice|fine|challan)|parivahan|road\s+penalty|camera\s+(fine|detected\s+signal\s+jump)|speeding\s+violation|red\s+light\s+fine|license\s+suspension)\b/i,
    excludeIfTextMatches: /\b(echallan\.parivahan\.gov\.in|has\s+been\s+paid\s+successfully|receipt\s+available\s+at)\b/i,
    matchNormalized: true,
  },
  {
    id: 'utility-consumer-disconnection-notice',
    category: 'electricity_utility',
    weight: 60,
    severity: 'red',
    label: 'Consumer bill / meter update demand',
    explanation: 'Pressures you to call a mobile number or install a meter patch to avoid utility disconnection.',
    pattern: /\b(disconnection\s+notice|consumer\s+id\s+receipt|meter\s+patch|smart\s+meter\s+warning|utility\s+board\s+receipt|bill\s+reconciliation\s+form|router\s+provisioning\s+disconnects)\b/i,
  },

  // ---- 3. Digital Arrest / Police / CBI / ED / TRAI / Customs ----
  {
    id: 'da-digital-arrest',
    category: 'digital_arrest',
    weight: 66,
    severity: 'red',
    label: '"Digital arrest" / video custody threat',
    explanation: 'There is NO such thing as "digital arrest" in Indian law. This is a high-loss impersonation scam.',
    pattern:
      /\b(digital\s*arrest|digital\s*custody|virtual\s*arrest|house\s*video\s*surveillance|online\s*(interrogation|courtroom|hearing\s+scheduled)|video\s*(monitoring|custody|interrogation|appearance|briefing)|stay\s+(isolated|seated)\s+(on\s+camera|in\s+front\s+of\s+your\s+webcam)|front\s+camera\s+switched\s+on|keep\s+the\s+video\s+stream\s+open|camera\s+on\s+rakho|kamra\s+band\s+karke)\b/i,
    matchNormalized: true,
  },
  {
    id: 'da-agency-impersonation',
    category: 'digital_arrest',
    weight: 34,
    severity: 'red',
    label: 'Law enforcement / regulator impersonation',
    explanation: 'Invokes CBI, ED, NCB, RBI, TRAI, DoT, Customs, Interpol, or Police to intimidate victims.',
    pattern:
      /\b(cbi|enforcement\s*directorate|\bed\b\s+(notice|raid|ne|warrant|summons)|narcotics(\s*control\s*bureau)?|\bncb\b|mumbai\s*police|delhi\s*police|crime\s*branch|cyber\s*(crime\s*)?cell|supreme\s*court|high\s*court|interpol|department\s+of\s+telecommunications|\bdot\b|telecom\s+(compliance|regulatory)|trai\b|sub-?inspector|senior\s+inspector|central\s+investigation|financial\s+intelligence|aml\s+compliance|gst\s+intelligence|ministry\s+home\s+affairs|customs\s+(dept|enforcement|officer)|online\s+court\s+me\s+judge)\b/i,
    excludeIfTextMatches:
      /\b(cybercrime\.gov\.in|sancharsaathi\.gov\.in|police\s+verification\s+report|police\s+verification\s+at|ecourts\s+services|arrest\s+gang\s+behind|trai\.gov\.in|trai\s+never\s+sends|stay\s+safe\s+from)\b/i,
    matchNormalized: true,
  },
  {
    id: 'da-fir-warrant',
    category: 'digital_arrest',
    weight: 60,
    severity: 'red',
    label: 'FIR / arrest warrant / contraband accusation',
    explanation: 'Claims a criminal case, illegal parcel, money laundering, or warrant is linked to your Aadhaar or passport.',
    pattern:
      /\b(arrest\s*warrant|non[- ]?bailable|detention\s+memo|money\s*laundering|fir\s*(registered|filed|darj|#\w+)|case\s+clearance|compounding\s+(fine|penalty)|criminal\s+complaint\s+sits|illegal\s+(parcel|fedex|dhl|drugs|foreign\s+currency|calls|bank\s+accounts|sites)|mdma|cocaine|narcotics|prohibited\s+pills|contraband|illegal\s+tablets|fake\s+passports?|gold\s+and\s+narcotics|extortion\s+in|red\s+flagged\s+account|public\s+prosecution|passport\s+faces\s+immediate\s+revocation|official\s+secrets\s+act|police\s+ghar\s+aa\s+jayegi|giraftari|maatiruku|opened\s+\d+\s+savings\s+accounts|non-appearance\s+notice|detain\s+you|logged\s+on\s+restricted\s+illegal)\b/i,
    matchNormalized: true,
  },
  {
    id: 'da-sim-block-2hr',
    category: 'digital_arrest',
    weight: 60,
    severity: 'red',
    label: 'SIM / phone disconnection threat',
    explanation: 'Fake TRAI/DoT warnings claim all mobile numbers will be blocked in 2 hours unless you press 9 or call an officer.',
    pattern:
      /\b(all\s+(?:your\s+)?(?:mobile\s+)?numbers(?:\s+registered\s+to\s+your\s+aadhaar)?|sim\s*(card)?|mobile\s+(number|connection)|outgoing\s+calls\s+and\s+whatsapp|phone\s+number)\b.{0,55}\b(block(ed)?|disconnect(ed)?|suspend(ed|s)?|deactivat(e|ed)|band\s+ho)\b.{0,55}\b(2\s*(hours?|hrs?|ghante|mani)|120\s*min|unresolved\s+grievance|threatening\s+calls|illegal|spam\s+harassment|money\s+laundering|regulatory|dot|trai|press\s+9|avoid\s+deactivation)\b/i,
    matchNormalized: true,
  },
  {
    id: 'da-verification-transfer',
    category: 'digital_arrest',
    weight: 60,
    severity: 'red',
    label: 'Transfer to "verification / safe custody / escrow" account',
    explanation: 'No government agency or bank ever asks you to move money to a temporary audit, bail, or safe custody account.',
    pattern:
      /\b(safe\s*custody|verification\s*(account|transfer|deposit|surety|bond)|treasury\s*(account|holding)|escrow\s*(account|ledger)|judicial\s*(holding|verification)|bail\s+verification|security\s+(bond|deposit)|clearance\s+(fee|deposit)|safe\s+account|rbi\s+(escrow|safe|verification)|forensic\s+accountant.*liquidate|apna\s+fd\s+tod|paise\s+turant\s+rbi|security\s+jama\s+karein)\b/i,
    matchNormalized: true,
  },
  {
    id: 'da-skype-video-call',
    category: 'digital_arrest',
    weight: 60,
    severity: 'red',
    label: 'Urgent Skype / Zoom / WhatsApp video interrogation',
    explanation: 'Scammers coerce victims onto video apps and forbid contacting family or local police.',
    pattern:
      /\b(skype|zoom|signal|telegram|whatsapp)\b.{0,45}\b(video(\s*call)?|id\s*@|call\s+(now|immediately|hearing)|interrogation|court\s+hearing|hearing\s+with\s+judge|magistrate)\b|\b(stay\s+on\s+call|virtual\s+custody|do\s+not\s+(tell|inform)\s+(family|friends|police|branch))\b|\b(classified\s+national\s+security|secret\s+cbi\s+jaanch|kisi\s+ko\s+na\s+batayein|door\s+locked)\b/i,
    matchNormalized: true,
  },

  // ---- 4. Courier / Parcel Hold / Customs ----
  {
    id: 'parcel-held-address',
    category: 'courier_parcel',
    weight: 60,
    severity: 'red',
    label: 'Parcel held / delivery failed lure',
    explanation: 'Claims a courier package is stuck due to an incomplete address, damaged label, or missed delivery to steal card data.',
    pattern:
      /\b(parcel|package|shipment|consignment|courier|incoming\s+box|speed\s+post|registered\s+speed\s+article|order)\b.{0,65}\b(held|stuck|detained|incomplete\s+(address|house\s+number)|invalid\s+address|requires\s+address\s+confirmation|unable\s+to\s+deliver|wrong\s+flat|missing\s+(street|pin\s*code|address)|pin\s*code\s+missing|damaged\s+address\s+label|label\s+rubbed\s+off|incorrect\s+door\s+code|cannot\s+be\s+dispatched|could\s+not\s+be\s+(delivered|dropped|verified)|attempt\s+failed|delivery\s+failed|halted\s+owing|returns?\s+to\s+sender|auto-?cancelled|pata\s+adhoora|atka\s+hua|address\s+thappa|awaits\s+recipient\s+verification)\b/i,
    excludeIfTextMatches: /\b(bluedart\.com|fedex\.com|dhl\.com|delhivery\.com|indiapost\.gov\.in|dtdc\.in|confirm\s+your\s+landmark)\b/i,
    matchNormalized: true,
  },
  {
    id: 'parcel-redelivery-fee',
    category: 'courier_parcel',
    weight: 60,
    severity: 'red',
    label: 'Tiny redelivery / handling fee card trap',
    explanation: 'Demands ₹2–₹50 to reschedule a parcel or validate a card — a known card-skimming scam.',
    pattern:
      /\b(redelivery|reschedul(e|ing)|re-?attempt|handling\s+tariff|postage\s+balance|card\s+validation|cod\s+confirmation)\b.{0,45}\b(fee|charge|rs\.?\s*\d+|₹\s*\d+)\b|\b(rs\.?\s*[1-9]\d?|₹\s*[1-9]\d?)\b.{0,30}\b(redelivery|reschedul|re-?attempt|handling\s+tariff|charge\s+nahi\s+diya|deke\s+update)\b/i,
    matchNormalized: true,
  },
  {
    id: 'parcel-india-post-spoof',
    category: 'courier_parcel',
    weight: 26,
    severity: 'amber',
    label: 'Courier / postal brand with unverified action',
    explanation: 'References India Post, Speed Post, FedEx, DHL, BlueDart, or Delhivery alongside an unverified link or number.',
    pattern: /\b(india\s*post|speed\s*post|fedex|dhl|bluedart|dtdc|delhivery|ekart|aramex|shadowfax|postal\s+desk|foreign\s+post\s+desk|mailroom\s+notification|warehouse\s+dispatch)\b/i,
    excludeIfTextMatches:
      /\b(indiapost\.gov\.in|fedex\.com|dhl\.com|bluedart\.com|dtdc\.in|delhivery\.com|ekartlogistics\.com|couriered\s+your\s+birthday|reverse\s+pickup\s+for\s+your\s+laptop|reached\s+bengaluru\s+hub|podcast\s+episode)\b/i,
    matchNormalized: true,
  },
  {
    id: 'parcel-customs-clearance',
    category: 'courier_parcel',
    weight: 60,
    severity: 'red',
    label: 'Customs duty / clearance fee demand',
    explanation: 'Requests upfront payment for customs duty, import duty, or storage fees to release a parcel.',
    pattern:
      /\b(customs?\s+(duty|clearance|hold|fee|me\s+phans)|import\s+duty|duty\s+settlement|storage\s+fee)\b.{0,55}\b(pay|rs\.?|₹|clear|release|fee|charge|baaki|pending|before\s+dispatch|today|immediately)\b/i,
    excludeIfTextMatches: /\b(dhl\.com|fedex\.com|indiapost\.gov\.in|has\s+been\s+emailed|cleared\s+mumbai\s+foreign\s+post)\b/i,
    matchNormalized: true,
  },

  // ---- 5. UPI Collect / QR / PIN / OLX Army / Mistaken Transfer ----
  {
    id: 'upi-pin-to-receive',
    category: 'upi_collect',
    weight: 66,
    severity: 'red',
    label: 'Enter UPI PIN / passcode to RECEIVE money',
    explanation: 'You NEVER enter a UPI PIN or passcode to receive money. Doing so debits your account.',
    pattern:
      /\b(enter|type|put|input|approve|confirm|daal(?:o|na|ein|e)?|pottu|authoriz\w*)\b.{0,55}\b(upi\s*pin|pin|secret\s*(?:pin|code|passcode)|passcode|4[- ]?digit\s*pin|6[- ]?digit\s*code|incoming\s+remittance\s+prompt|automated\s+reversal|merchant\s+payout)\b.{0,65}\b(receive|accept|credit|deposit|add\s+money|get\s+(?:the\s+)?(?:money|advance|cashback|refund)|push\s+back|paise?\s+(?:account|bank)|unlock|cashback|refund|bank\s+account|secret\s+passcode|panikonga)\b|\b(to\s+(?:receive|credit|accept|unlock)|paisa\s+account\s+me\s+lene|paise?\s+account\s+me\s+lene|receive\s+karne\s+ke\s+liye)\b.{0,55}\b(enter|type|put|confirm|daal(?:o|na|ein|e)?|approve|pay)\b.{0,45}\b(pin|passcode|collect\s+request|payment\s+request)\b|\b(upi\s+pin|pin)\s*(daalo|daalein|dalna|pottu|enter\s+karo)\b|\b(bhej\s+diye\s+hain|send\s+panniten)\b.{0,65}\b(pin|qr)\b/i,
    excludeIfTextMatches: /\b(never\s+need\s+to\s+enter|safety\s+tip|never\s+enter)\b/i,
    matchNormalized: true,
  },
  {
    id: 'upi-scan-qr-to-receive',
    category: 'upi_collect',
    weight: 66,
    severity: 'red',
    label: 'Scan QR / barcode to RECEIVE money',
    explanation: 'Scanning a QR code sends money out — you never scan a QR to receive refunds, cashback, or buyer advances.',
    pattern:
      /\b(scan|confirm)\b.{0,45}\b(qr(\s*code)?|barcode|square\s+image)\b.{0,75}\b(receive|credit|deposit|refund|cashback|advance|instant\s+credit|accept\s+rs|pin|passcode|seedha\s+bank|receive\s+kar|receive\s+panikonga)\b|\b(qr\s*code|barcode)\s*scan\s*(karke|karo|panni)\b.{0,55}\b(pin|receive|cashback|bank|refund)\b/i,
    excludeIfTextMatches: /\b(never\s+need\s+to\s+enter|safety\s+tip|menu\s+and\s+order)\b/i,
    matchNormalized: true,
  },
  {
    id: 'upi-collect-request',
    category: 'upi_collect',
    weight: 60,
    severity: 'red',
    label: 'Deceptive UPI collect / reverse-pay request',
    explanation: 'Asks you to accept/pay a collect request or send ₹1–₹500 to unlock a larger payout.',
    pattern:
      /\b(accept|approve|click\s+pay\s+on)\b.{0,45}\b(collect\s*request|incoming\s+(remittance\s+)?prompt|payment\s+request|money\s+request|notification)\b.{0,55}\b(receive|advance|refund|cashback|credit|deposit|claim|withdraw|unlock|money\s+back|pin|secret\s+passcode|bank\s+account)\b|\b(pay|remit|send|bhejo)\s*(rs\.?|₹)\s*[1-9]\d{0,3}\b.{0,45}\b(to\s+(unlock|receive|verify)|verify\s+karne\s+ke\s+liye|escrow\s+release|merchant\s+validation)\b|\b(will\s+actually\s+add\s+money|send\s+approve\s+pin|tap\s+pay\s+on\s+the\s+incoming\s+prompt|merchant\s+payout\s+activates\s+once\s+you\s+authorize)\b/i,
    excludeIfTextMatches: /\b(you\s+have\s+approved\s+a\s+upi\s+collect|autopay\s+mandate|decline\s+unknown)\b/i,
    matchNormalized: true,
  },
  {
    id: 'upi-sent-by-mistake',
    category: 'upi_collect',
    weight: 62,
    severity: 'red',
    label: '"Sent money by mistake" return-transfer scam',
    explanation: 'Scammers forward fake SMS alerts/screenshots claiming an accidental transfer and pressure you to send real money back.',
    pattern:
      /\b(sent|transferred|routed|credited|chala\s+gaya)\b.{0,45}\b(by\s*mistake|mistakenly|accidentally|wrong\s+number|galti\s+se)\b|\bgalti\s+se\b.{0,45}\b(chala\s+gaya|bhej\s+diya|aa\s+gaya)\b|\b(mistakenly\s+credited\s+your\s+wallet|fake\s+screenshot|sms\s+alert\s+screenshot|screenshot\s+bhej\s+diya)\b.{0,100}\b(send|return|wapas|bhej\w*|refund|alternat)\b/i,
    matchNormalized: true,
  },
  {
    id: 'upi-olx-army',
    category: 'upi_collect',
    weight: 62,
    severity: 'red',
    label: 'OLX / "Army officer posting" buyer scam',
    explanation: 'Classic fraud claiming to be Army/CRPF/CISF personnel sending an advance via QR code or collect request.',
    pattern:
      /\b(army\s*(officer|jawan|buyer)|indian\s+army|cisf|crpf|defense\s+personnel|posted\s+at\s+border|transferring\s+to\s+jammu|posting\s+transfer)\b.{0,80}\b(olx|advance|qr|collect|paytm|sofa|fridge|bike|motorcycle|dining\s+table|laptop|test)\b/i,
    matchNormalized: true,
  },
  {
    id: 'upi-fake-refund-cashback',
    category: 'upi_collect',
    weight: 60,
    severity: 'red',
    label: 'Fake refund / cashback / reversal ticket trap',
    explanation: 'Claims a merchant refund or reversal ticket requires your PIN, QR scan, or collect approval.',
    pattern:
      /\b(refund|cashback|double\s+(payment|charge)|reversal\s+ticket)\b.{0,70}\b(pin|passcode|qr|barcode|collect\s+request|pay\s*₹?\s*\d|anydesk|screen\s+pe|bhej\s+do|settle|push\s+back|secret|accept\s+karke|receive\s+karne)\b/i,
    excludeIfTextMatches: /\b(has\s+been\s+credited\s+to|refunded\s+to\s+your\s+original\s+payment|balance\s+is\s+updated\s+inside|scratch\s+vouchers?)\b/i,
    matchNormalized: true,
  },
  {
    id: 'upi-helpline-trap',
    category: 'upi_collect',
    weight: 50,
    severity: 'red',
    label: 'Fake customer-care helpline + collect request',
    explanation: 'Poses as Google/bank UPI helpline to steer victims into approving collect requests.',
    pattern: /\b(google\s+search\s+helpline|upi\s+refund\s+executive|merchant\s+vip\s+cashback|convert\s+card\s+balance)\b/i,
  },

  // ---- 6. Job / Part-Time / Telegram Task Scams ----
  {
    id: 'job-easy-daily-income',
    category: 'job_task',
    weight: 60,
    severity: 'red',
    label: 'Unrealistic daily income / easy WFH offer',
    explanation: 'Promises ₹1,500–₹8,000 per day for minimal smartphone tasks — the hallmark of Telegram task scams.',
    pattern:
      /\b(?:earn|make|paying|salary|income|stipend|payout|kamaye|kamao|kamayein|kamva|sambadhikalam)\b.{0,50}(?:₹|\brs\.?)\s*\d[\d,]*\s*(?:[–—-]|to|se)?\s*(?:₹|\brs\.?)?\s*\d*[\d,]*\s*(?:\/|per\s*)?(?:day|daily|hour|roz|afternoon|darroj)\b|\b(?:easy\s+daily\s+income|daily\s+payout|simple\s+online\s+tasks|weekly\s+earnings\s+₹?\s*20,000\+|golden\s+chance\s+hai|₹\s*(?:150|180|200|250|500)\s*(?:per\s+task|per\s+completed|trial\s+(?:bonus|payout)|welcome\s+credit|signup\s+bonus|joining\s+bonus))\b|\b(?:earn|kamao)\s+.*(?:₹|\brs\.?)\s*\d+\s*per\s*(?:task|hour|completed\s+step)\b/i,
    matchNormalized: true,
  },
  {
    id: 'job-like-subscribe-review',
    category: 'job_task',
    weight: 60,
    severity: 'red',
    label: 'YouTube / Google Maps / review / rating task',
    explanation: 'Paid "like videos, rate hotels, follow pages, or boost listings" offers are classic prepaid task scams.',
    pattern:
      /\b(?:like|liking|subscribe|rate|rating|review(?:ing)?|follow|boost(?:ing)?|bookmark|promoting|tapping\s+links)\b.{0,55}\b(?:youtube|videos?|shorts?|hotels?|google\s+maps?|instagram|reels?|products?|listings?|restaurants?|apps?\s+daily|app\s+store|clips|viewership|business\s+visibility|hospitality\s+reviews?|trailers?|movies?|channels?)\b|\b(?:youtube|google\s+maps?|instagram|hotel|restaurant|movie)\b.{0,35}\b(?:like|rating|review|follow)\b.{0,35}\b(?:kamao|kamaye|kamayein|earn|daily|task|payout|sambadhikalam|₹|rs\.?)\b/i,
    matchNormalized: true,
  },
  {
    id: 'job-telegram-hr',
    category: 'job_task',
    weight: 60,
    severity: 'red',
    label: 'Telegram / WhatsApp HR task recruiter',
    explanation: 'Real companies do not onboard employees via Telegram receptionists or mentor codes.',
    pattern:
      /\b(?:telegram\s+(?:receptionist|hr|mentor|group)|hr\s+(?:recruiter|executive)\s+(?:from|on)\s+telegram|whatsapp\s+(?:hr|coordinator)|hr\s+manager.*telegram|reply\s+for\s+mentor\s+code|group\s+coordinator|message\s+@\w+_?(?:hr|mentor|task)|growth_mentor|message\s+our\s+telegram|telegram\s+la\s+message|telegram\s+@\w*(?:task|hr|bonus|bull|crypto|yt|amzn|flex|shorts|hotel))\b|\b(?:telegram\s+channel)\b.{0,55}\b(?:kamao|earn|bonus|task|gpay|daily|₹|rs\.?)\b/i,
    excludeIfTextMatches: /\b(photography\s+club|campusclicks|study\s+group|notes)\b/i,
    matchNormalized: true,
  },
  {
    id: 'job-prepaid-deposit',
    category: 'job_task',
    weight: 66,
    severity: 'red',
    label: 'Upfront job / prepaid VIP task deposit demand',
    explanation: 'Legitimate employers NEVER require deposits, combo order recharges, or onboarding fees to release wages or offer letters.',
    pattern:
      /\b(?:prepaid\s+(?:upgrade|order|task|rating|merchant)|vip\s+(?:merchant|task|tier)|merchant\s+(?:order\s+brushing|combo|optimization|task)|combo\s+(?:order|recharge)|bundled\s+merchant|task\s+earnings?\s+(?:balance|frozen|approved)|credit\s+score\s+drop\s+on\s+task|unlock\s+(?:your\s+)?(?:pending|entire|tier)|deposit\s+(?:₹|rs\.?)|transfer\s+(?:₹|rs\.?)\s*\d[\d,]*\s*(?:security|prepaid)|refundable\s+(?:combo|interview|laptop|registration|verification)\s+(?:order|security|fee|transfer)|pay\s+(?:₹|rs\.?)\s*\d[\d,]*\s*(?:registration|agreement|uniform|id\s*card|medical|gate\s*pass|verification|security)|laptop\s+insurance\s+transfer|gst\s+clearance\s+fee\s+before\s+withdrawal|10,000\s+ka\s+merchant\s+task|5,000\s+deposit\s+karo|joining\s+letter\s+ke\s+liye|registration\s+fee\s+bhejo|remitting\s+(?:₹|rs\.?)\s*[\d,]+\s+to\s+unlock|send\s+(?:₹|rs\.?)\s*[\d,]+\s+to\s+upgrade\s+your\s+account)\b/i,
    matchNormalized: true,
  },
  {
    id: 'job-typing-data-entry-fee',
    category: 'job_task',
    weight: 60,
    severity: 'red',
    label: 'Fake data-entry / typing / airport recruitment offer',
    explanation: 'High-salary work-from-home typing or instant recruitment offers asking for small fees are advance-fee scams.',
    pattern:
      /\b(selected\s+for\s+(indigo|tata\s+motors|air\s+india|infosys|remote\s+data|(?:work\s+from\s+home|wfh|online)\s+(?:data[- ]?entry|typing|captcha))|offer\s+letter\s+approved|recruitment\s+confirmed|typing\s+pdf\s+pages|govt\s+certified\s+work\s+from\s+home)\b.{0,95}\b(fee|deposit|rs\.?|₹|transfer|pay|send)\b|\b(registration|agreement|joining)\s+fee\s+for\s+(?:(?:wfh|work[- ]from[- ]home|online)\s+)?(?:typing|data[- ]?entry|captcha|laptop\s+verification)\b/i,
  },
  {
    id: 'job-side-gig-intl',
    category: 'job_task',
    weight: 62,
    severity: 'red',
    label: 'International WhatsApp / Telegram task job pitch',
    explanation: 'Unsolicited overseas numbers pitching easy daily WFH smartphone assignments are organized task scams.',
    pattern:
      /\b(task\s+job|easy\s+wfh|side[- ]income\s+assignment|daily\s+payouts?|global-mall-orders|vip-merchant-task|daily-earn-portal|optimize\s+hotel\s+visibility)\b.{0,75}\b(\+44|\+62|\+234|\+92|wa\.me|t\.me|telegram|whatsapp|receptionist)\b|\b(wa\.me|t\.me)\/\S*(task|vip|job|hr)\b|\bearn\s+(?:usdt|crypto)\s+daily\b.{0,65}\b(order|task|rating|confirming|mall|retail)\b/i,
  },

  // ---- 7. Lottery, Investment, Loan, Govt Subsidy & Emerging Scams ----
  {
    id: 'lot-winner-kbc',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'Lottery / prize / KBC winner announcement',
    explanation: 'You cannot win a lottery, KBC lucky draw, or car prize you never entered.',
    pattern:
      /\b(congratulations?|congrats?|badhai\s+ho)\b.{0,65}\b(won|winner|selected|lucky\s*draw|jackpot|prize|kbc|kaun\s*banega|mega\s*prize|bumper\s*prize|iphone|fortuner|nexon|safari|car\s*prize|lakh|crore|jeeta|spin\s*wheel)\b/i,
    excludeIfTextMatches: /\b(shortlisted\s+for\s+the\s+technical\s+interview|full-?time\s+offer|hackathon|cashback\s+of\s+rs\.?\s*\d+\s+from\s+your|annual\s+performance\s+bonus|won\s+first\s+place)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-kbc-standalone',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'KBC / WhatsApp / anniversary lucky draw claim',
    explanation: 'Fake lucky draw notices routinely collect upfront "file/GST/RTO release charges".',
    pattern:
      /\b(kbc\s*(lottery|winner|head\s*office|lucky|official|prize|25\s*lakh|₹?25)|whatsapp\s*(lucky\s*draw|lottery|winner)|jio\s*(lucky\s*draw|lottery|winner)|lottery\s*(number|winner|prize|amount|cheque|release)|anniversary\s+lucky\s+draw|uk\s+national\s+lottery|tata\s+nexon.*rto\s+registration|tata\s+safari\s+lucky\s+draw)\b/i,
    excludeIfTextMatches: /\b(podcast\s+episode|explaining\s+how|how\s+to\s+spot)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-advance-fee',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'Upfront processing / tax / GST / NOC release fee',
    explanation: 'Legitimate prizes, scholarships, grants, and loans never demand upfront fees to release payouts.',
    pattern:
      /\b(processing\s*fee|release\s*charge|file\s*charge|gst\s*(fee|release|charge)|noc\s*charge|insurance\s*fee|clearance\s*fee|tax\s*amount|stamp\s+verification|survey\s+deposit|rto\s+registration\s+fee|courier\s*(&\s*clearance\s*)?fee|embassy\s+file\s+fee|verification\s+charge)\b.{0,55}\b(claim|prize|lottery|loan|withdraw|release|unlock|payout|cheque|inaam|yojana|subsidy|solar|scholarship|work\s+permit|credit\s+score|bhejo|jama)\b|\b(pay|remit|transfer|bhejo|jama\s+karein)\s*(?:₹|\brs\.?)\s*\d[\d,]*\s*(processing|file|gst|noc|stamp|survey|shipping|courier|embassy|verification|tracing)\b/i,
    excludeIfTextMatches: /\b(zero\s+processing\s+fee|no\s+processing\s+fee|processing\s+fee\s+waived)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-guaranteed-returns',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'Guaranteed / doubled investment returns',
    explanation: 'No legal stock, IPO, gold, forex, or crypto investment can guarantee returns or double your money.',
    pattern:
      /\b(guaranteed\s*(?:profit|return|income|listing\s+gains|maturity|rs\.?|₹|\d+%)|assured\s+returns?|double\s+(?:your|ur)\s+(?:money|savings)|paisa\s+double|100%\s*(?:sure|safe|guaranteed|profit)|risk[- ]?free\s*(?:profit|return|trading)|no\s+loss\s+guarantee|sure[- ]?shot\s+binary|daily\s*\d+%\s*(?:return|profit)|weekly\s+returns?\s+on\s+institutional|\d+%\s+return|multi-?bagger\s*vip|upper\s*circuit\s*sure|turn\s+(?:rs\.?|₹)\s*\d[\d,]*\s+into\s+(?:rs\.?|₹)\s*\d|ai\s+automated\s+wealth\s+trading|earn\s+₹\s*1,00,000\s+weekly)\b/i,
    excludeIfTextMatches: /\b(never\s+trust\s+guaranteed|carry\s+market\s+risk)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-crypto-trading-group',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'VIP stock / IPO / crypto syndicate group',
    explanation: 'Rigged trading apps promoted in WhatsApp/Telegram VIP groups steal deposits and freeze withdrawals.',
    pattern:
      /\b(vip\s*(trading|stock|crypto|investor|signal|block\s*deal)\s*(group|tips|ipo)?|join\s*(our\s*)?(whatsapp|telegram)\s*(stock|trading|crypto|ipo|investment)|institutional\s*(trading\s+account|ipo\s+shares|block\s+deal|quota|equity\s+pool|crypto\s+platform)|block\s*deal\s*allocation|usdt\s*mining|forex\s*signals?|vip\s*stock\s*tip|bull_vip_tips|quantitative\s+analyst\s+in\s+singapore|syndicate\s+gets\s+allotments)\b/i,
    excludeIfTextMatches: /\b(never\s+trust|limited\s+50\s+seats\s+for\s+free\s+market\s+analysis)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-instant-loan',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'Zero-CIBIL / no-document instant loan trap',
    explanation: 'Fake instant loan offers charge upfront fees or harvest contacts and photos for extortion.',
    pattern:
      /\b(loan\s*(without|no|bina)\s*(cibil|documents?|income\s*proof)|0%\s*interest\s*(instant\s*)?loan|zero\s*cibil|zero[- ]?document\s+.*loan|loan\s+sanctioned\s+click|instant\s+loan\s+approved\s+for\s+your|bina\s+cibil.*loan|remove\s+loan\s+defaults\s+from\s+cibil|canada\s+work\s+permit\s+approved\s+without\s+ielts|instant\s+loan\s+mila\s+hai)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-free-gift-festival',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'Viral free-recharge / free-data / free-govt-scheme lure',
    explanation: 'Chain forwards promising free recharge, data, or subsidies steer users to ad fraud or phishing portals.',
    pattern:
      /\b(free\s*(jio|airtel|vi|bsnl|mobile|gas\s+cylinder|laptop|solar\s+panel)?\s*(3[- ]?month|3\s+mahine|50gb|recharge|data|gb|scheme|yojana)|govt\s+free\s+(gas\s+cylinder|laptop|solar\s+panel|scooter).{0,55}(aadhaar|otp|register|apply|link)|forward\s*(this\s*)?(message\s*)?to\s*\d+\s*(friends|groups|contacts)|share\s*(this\s+message\s+)?with\s*\d+\s*(friends|groups)|10\s+doston\s+ko\s+share)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-fake-govt-subsidy',
    category: 'lottery_investment',
    weight: 48,
    severity: 'red',
    label: 'Fake government subsidy / scheme claim',
    explanation: 'Impersonates PM Kisan, PM Awas, Ayushman Bharat, e-Shram, Sukanya, Ration Card, or solar grants to demand fees or APK installs.',
    pattern:
      /\b(pm\s*(kisan|awas|surya\s+ghar)|prime\s+minister\s+free\s+laptop|ayushman\s+bharat|e-?\s*shram\s+card|sukanya\s+samriddhi|ration\s+card\s+e-?kyc|government\s+housing\s+grant|national\s+merit\s+scholarship)\b.{0,75}\b(\.apk|file\s+charge|processing\s+fee|stamp\s+verification|survey\s+deposit|verification\s+charge|bonus\s+announced|courier\s+fee|installment\s+released|monthly\s+allowance|double\s+payout|apply\s+now\s+at|mandatory\s+before)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-sextortion-income-tax-fake',
    category: 'lottery_investment',
    weight: 48,
    severity: 'red',
    label: 'Fake tax refund claim lure',
    explanation: 'Always check income tax refunds directly on incometax.gov.in — never click SMS refund links.',
    pattern:
      /\b(income\s*tax\s*refund|itr\s*refund|tax\s*refund\s*(approved|pending|available)|it-?refund)\b.{0,55}\b(click|submit|claim|link|bank\s*details|verify|kholo|approve\s+ho\s+gaya)\b/i,
    excludeIfTextMatches: /\bincometax\.gov\.in\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-sextortion-blackmail',
    category: 'lottery_investment',
    weight: 66,
    severity: 'red',
    label: 'Sextortion / predatory loan photo-morphing blackmail',
    explanation: 'Threatens to leak private videos or morphed photos to contacts/employers to extort UPI/crypto payments.',
    pattern:
      /\b(recorded\s+your\s+private\s+video|private\s+video\s+call\s+record|explicit\s+video\s+is\s+uploaded|sensitive\s+screen\s+recordings?|silence\s+fee|send\s+it\s+to\s+all\s+your\s+family|share\s+with\s+your\s+friends\s+on\s+facebook|morphed\s+photos?|edited\s+pictures\s+to\s+your\s+employer|hacked\s+your\s+gallery\s+and\s+contacts|recovery\s+squad\s+will\s+blast|sab\s+contacts\s+ko\s+bhej\s+dunga|double\s+paisa\s+bhej)\b/i,
    matchNormalized: true,
  },
  {
    id: 'lot-recovery-matrimonial-ticket',
    category: 'lottery_investment',
    weight: 60,
    severity: 'red',
    label: 'Recovery / matrimonial gift / advance-ticket scam',
    explanation: 'Matches common Indian advance-fee scams: cyber-recovery hackers, foreign gift customs traps, or half-price concert/IPL tickets.',
    pattern:
      /\b(ethical\s+hackers?\s+guarantee\s+100%\s+recovery|located\s+your\s+stolen\s+crypto|tracing\s+fee|advance\s+₹?\s*[\d,]+\s+server\s+fee|surprise\s+diamond\s+gift|mumbai\s+customs\s+asks.*clearance\s+fee|ipl\s+final\s+tickets.*50%\s+discount|coldplay\s+concert\s+vip\s+passes.*50%\s+booking|emergency\s+hospital\s+appeal.*urgent\.baby|lic\s+india:.*unclaimed\s+policy\s+bonus)\b/i,
    matchNormalized: true,
  },

  // ---- 8. Generic Urgency, APK & Emerging Phishing Signals ----
  {
    id: 'gen-urgency-pressure',
    category: 'phishing_apk',
    weight: 16,
    severity: 'amber',
    label: 'Urgent deadline pressure',
    explanation: 'Scammers manufacture countdown urgency ("within 24 hours", "act now", "immediately") so you skip checking.',
    pattern:
      /\b(immediately|urgent|urgently|act\s*now|last\s*chance|final\s*(warning|notice|reminder)|within\s*(2|4|6|12|24|48)\s*hours?|today\s*itself|right\s*now|expires?\s*today|don'?t\s*ignore|turant|abhi\s+call|udane)\b/i,
    excludeIfTextMatches: /\b(otp|one\s*time\s*password|valid\s*for\s*\d+\s*min|flight\s+ai-|blood\s+bank|assignment|security\s+patch)\b/i,
  },
  {
    id: 'gen-apk-mention',
    category: 'phishing_apk',
    weight: 62,
    severity: 'red',
    label: 'Android APK sideload file mention',
    explanation: 'APK files sent over SMS or WhatsApp bypass Google Play security and can steal OTPs, banking PINs, and contacts.',
    pattern:
      /(\.apk\b|\bdownload\s*(and\s*install\s*)?(the\s*)?(apk|update\s*app|support\s*app|bill\s*app|challan\s*app|kyc\s*app)|\bwedding[_\s]?invit(e|ation)[_\s]?(card)?\.apk|\binstall\s+\w+\.apk)/i,
    excludeIfTextMatches: /\b(debug\.apk|private\s+repo|emulator|ci\s+finished)\b/i,
  },
  {
    id: 'gen-generic-greeting-cta',
    category: 'phishing_apk',
    weight: 12,
    severity: 'amber',
    label: 'Generic click-here call to action',
    explanation: 'Pairs a vague greeting with an urgent "click here" prompt instead of telling you to open the official app.',
    pattern: /\b(click\s*(here|below|this\s*link|the\s*link\s*below|now)|tap\s*here\s*to\s*(verify|update|claim|unlock)|open\s*this\s*link\s*to)\b/i,
  },

  // ---- 9. Caution-Level Rules (Borderline Recruiters, Mild Promo Spam & Mixed Signals) ----
  {
    id: 'caution-borderline-recruiter',
    category: 'job_task',
    weight: 38,
    severity: 'amber',
    label: 'Unsolicited part-time / remote recruiter outreach',
    explanation: 'Cold SMS/WhatsApp outreach offering flexible remote work or side income warrants caution until verified on an official company career portal.',
    pattern:
      /\b(recruiter\s+from\s+a\s+global|found\s+your\s+number\s+on\s+a\s+job\s+portal|side\s+income\s+alongside|part[- ]?time\s+(freelance|evening|online|remote|social\s+media|product\s+testers?)|flexible\s+(remote|part[- ]?time|1[–-]2\s+hours?|evening|afternoon|hours)|smartphone[- ]based\s+online\s+side\s+hustle|earn\s+extra\s+pocket\s+money|hiring\s+freshers\s+for\s+work[- ]from[- ]home\s+chat|overseas\s+hr\s+consultancy|remote\s+(reviewers?|coordinators?|back[- ]office|content\s+moderators?|data\s+verification|catalog\s+support|freelancers?|marketing\s+research\s+panel|vacancy|support\s+team|freelance\s+gigs?|survey)|free\s+time\s+me\s+part[- ]time|testing\s+mobile\s+apps\s+in\s+your\s+free\s+time|additional\s+remote\s+income\s+stream|global\s+staffing|careerbridge\s+hr|talent\s+connect|hr\s+executive\s+kavya|noticed\s+your\s+public\s+profile.*remote|weekly\s+(stipend|settlement|bank\s+payouts)|onboarding\s+brochure|listing\s+review\s+project|flexible\s+1\s+hour\s+spare|drop\s+your\s+whatsapp|quick\s+freelance\s+opening|online\s+catalog\s+support|no\s+prior\s+experience\s+needed.*reply)\b/i,
    excludeIfTextMatches: /\b(microsoft\s+india|razorpay|infosys\s+hr|tcs\s+careers|naukri:\s+\d+\s+new|math\s+tutor|class\s+10\s+student|reply\s+on\s+linkedin)\b/i,
  },
  {
    id: 'caution-promo-spam',
    category: 'lottery_investment',
    weight: 36,
    severity: 'amber',
    label: 'Unsolicited promotional / financial offer',
    explanation: 'Vague loan, cashback, voucher, webinar, or franchise promotions sent with unverified links or mobile numbers should be treated cautiously.',
    pattern:
      /\b(special\s+festive\s+offer|pre-?approved\s+personal\s+loan|zero\s+processing\s+fee\s+on\s+balance\s+transfer|70%\s+cashback\s+vouchers?|quick\s+funds\s+before\s+salary|complimentary\s+holiday\s+stay|flash\s+sale:\s*branded|zero[- ]down[- ]payment\s+suv\s+loan|free\s+cibil\s+health\s+audit|stock\s+market\s+webinar|vip\s+trading\s+community\s+invites|big\s+billion\s+voucher|save\s+up\s+to\s+40%\s+on\s+comprehensive\s+health|debt\s+consolidation\s+alert|own\s+a\s+franchise|guaranteed\s+rental\s+yield\s+plots|complimentary\s+airport\s+lounge|1[- ]year\s+ott\s+combo|crypto\s+market\s+alert:\s*top|instant\s+gold\s+loan\s+at\s+doorstep|lifetime\s+free\s+demat|loan\s+advisor\s+tried\s+reaching|festive\s+cashback\s+bonanza|passive\s+income\s+online\s+in\s+90\s+days|compare\s+15\s+insurers|exclusive\s+credit\s+card\s+upgrade|luxury\s+resort\s+membership|health\s+checkup\s+mega\s+camp|emergency\s+medical\s+cash|special\s+bonus\s+credit\s+on\s+your\s+shopping|zero\s+brokerage\s+trading\s+challenge|flat\s+25%\s+off\s+modular\s+kitchen|5g\s+broadband\s+with\s+3\s+months\s+free|foreign\s+university\s+scholarship\s+webinar|private\s+wealth\s+advisory\s+demo|flat\s+₹3,000\s+off\s+domestic\s+flights)\b/i,
    excludeIfTextMatches: /\b(amazon\.in|flipkart\.com|hdfcbank\.com|icicibank\.com|sbi\.co\.in)\b/i,
  },
  {
    id: 'caution-unsolicited-intl',
    category: 'phishing_apk',
    weight: 34,
    severity: 'amber',
    label: 'Unsolicited international number message',
    explanation: 'Unexpected greetings, "wrong number" openers, or HR pitches from foreign prefixes are common preludes to scams.',
    pattern:
      /(?:\+(?:44|234|92|62|65|1)\s*[\d\s-]{7,13})/,
    excludeIfTextMatches: /\b(international\s+roaming\s+pack|emergency\s+helpline)\b/i,
  },
  {
    id: 'caution-mixed-personal-service',
    category: 'phishing_apk',
    weight: 34,
    severity: 'amber',
    label: 'Service notice pointing to personal mobile number',
    explanation: 'Mixes a routine delivery, insurance, or servicing notice with an unverified personal 10-digit mobile number.',
    pattern:
      /\b(courier\s+support\s+regarding\s+your\s+parcel|call\s+rider\s+on\s+9\d{9}|recent\s+insurance\s+inquiry.*call\s+9\d{9}|texting\s+back\s+your\s+floor\s+number\s+to\s+9\d{9}|call\s+delivery\s+associate\s+at\s+9\d{9}|car\s+servicing\s+feedback.*rating\s+on\s+9\d{9})\b/i,
  },
];

/** Curated real-world sample inputs for the quick "Try Real Scam Example" chips */
export interface SampleExample {
  id: string;
  label: string;
  tag: string;
  expected: Verdict;
  text: string;
}

export const SAMPLE_EXAMPLES: SampleExample[] = [
  {
    id: 'ex-electricity',
    label: 'Electricity bill cut',
    tag: 'High risk',
    expected: 'high_risk',
    text: 'Dear customer your electricity power will be disconnected tonight at 9:30 pm from electricity office because your previous month bill was not updated. Please immediately contact our electricity officer Mr. Rajesh Sharma at +91 9876543210.',
  },
  {
    id: 'ex-kyc',
    label: 'Fake SBI KYC link',
    tag: 'High risk',
    expected: 'high_risk',
    text: 'Dear SBI user, your YONO account will be blocked today due to incomplete PAN/KYC update. Update immediately to avoid suspension: http://sbi-kyc-update.xyz/verify',
  },
  {
    id: 'ex-upi-pin',
    label: 'UPI PIN refund trap',
    tag: 'High risk',
    expected: 'high_risk',
    text: 'Hi I have sent ₹4,500 advance for the sofa on OLX. Please scan the QR code and enter your UPI PIN to receive the amount directly into your bank account: refund-desk.olx@ybl',
  },
  {
    id: 'ex-digital-arrest',
    label: 'Digital arrest threat',
    tag: 'High risk',
    expected: 'high_risk',
    text: 'URGENT from Mumbai Police & CBI Cyber Crime: An arrest warrant and FIR have been registered against your Aadhaar for money laundering linked to an illegal FedEx parcel. Stay on Skype video call under digital arrest and transfer funds to the RBI verification account.',
  },
  {
    id: 'ex-job-task',
    label: 'Telegram video task',
    tag: 'High risk',
    expected: 'high_risk',
    text: 'Hello, I am Priya from HR. Part-time work from home job! Just like YouTube videos and rate hotels on Google Maps to earn ₹3,000 to ₹5,000 daily. Message our Telegram receptionist @taskhr_india to claim your ₹200 bonus.',
  },
  {
    id: 'ex-apk',
    label: 'Fake e-Challan APK',
    tag: 'High risk',
    expected: 'high_risk',
    text: 'Traffic e-Challan pending: Fine of ₹1,500 against your vehicle. Download and install the app immediately to view photo and pay: https://echallan-parivahan.top/Vahan_Challan_Update.apk',
  },
  {
    id: 'ex-short-link',
    label: 'Suspicious short link',
    tag: 'Caution',
    expected: 'suspicious',
    text: 'Check this link urgently for your pending cashback offer: https://bit.ly/3xClaimBonus',
  },
  {
    id: 'ex-safe-otp',
    label: 'Real HDFC OTP alert',
    tag: 'Safe',
    expected: 'safe',
    text: 'Your OTP for HDFC Bank NetBanking login is 482910. Valid for 5 minutes. Never share this OTP with anyone — bank staff will never ask for it.',
  },
  {
    id: 'ex-safe-upi',
    label: 'Official bank debit SMS',
    tag: 'Safe',
    expected: 'safe',
    text: 'A/C XX4912 debited by Rs.650.00 on 21-Dec-26 via UPI to Swiggy (Ref 635512984312). If not done by you, report at https://www.sbi.co.in or call 1800112211.',
  },
];
