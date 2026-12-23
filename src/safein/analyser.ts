import {
  ADVISORY_OR_META_PATTERN,
  BENIGN_CONTEXT_PATTERN,
  BRAND_KEYWORDS,
  CATEGORY_META,
  CAUTION_UPI_LOCAL_WORDS,
  CategoryMeta,
  HEURISTIC_RULES,
  InputType,
  KNOWN_UPI_HANDLES,
  PROTECTIVE_DISCLAIMER_PATTERN,
  ScamCategoryId,
  SHORTENER_DOMAINS,
  SUSPICIOUS_TLDS,
  SUSPICIOUS_UPI_LOCAL_WORDS,
  TRUSTED_DOMAINS,
  TYPOSQUAT_PATTERNS,
  UNTRUSTED_SUBDOMAINS,
  Verdict,
} from './rules';

export interface SignalMatch {
  id: string;
  label: string;
  explanation: string;
  weight: number;
  severity: 'amber' | 'red';
  category: ScamCategoryId;
  matchedText?: string;
}

export interface ExtractedUrlEntity {
  raw: string;
  defanged: string;
  hostname: string;
  isTrusted: boolean;
  isShortener: boolean;
  isApk: boolean;
  isIpAddress: boolean;
  isPunycode: boolean;
  suspiciousTld: string | null;
  spoofedBrand: string | null;
  riskNotes: string[];
}

export interface ExtractedUpiEntity {
  raw: string;
  defanged: string;
  handle: string;
  isKnownHandle: boolean;
  isSuspiciousLocal: boolean;
  riskNote: string | null;
}

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
  severity: 'amber' | 'red';
  label: string;
  explanation: string;
}

export interface ExtractedEntities {
  urls: ExtractedUrlEntity[];
  upiIds: ExtractedUpiEntity[];
  phones: string[];
  amounts: string[];
}

export interface AnalysisResult {
  input: string;
  inputType: InputType;
  riskScore: number;
  verdict: Verdict;
  verdictLabel: string;
  primaryCategory: CategoryMeta;
  detectedCategories: Array<{ meta: CategoryMeta; score: number }>;
  signals: SignalMatch[];
  entities: ExtractedEntities;
  highlights: HighlightSpan[];
  recommendations: string[];
  hasProtectiveNotice: boolean;
  scanDurationMs: number;
  timestamp: number;
}

/** Defang URLs so users never accidentally tap malicious links */
export function defangUrl(raw: string): string {
  return raw
    .replace(/^https:\/\//i, 'hxxps://')
    .replace(/^http:\/\//i, 'hxxp://')
    .replace(/\./g, '[.]');
}

export function defangUpi(raw: string): string {
  return raw.replace(/@/g, '[@]');
}

/** Normalize obfuscated / leetspeak / dotted / spaced text for resilient regex matching */
function normalizeText(input: string): string {
  let s = input
    // Refang URLs so url scanners and rules see them clearly
    .replace(/hxxps:\/\//gi, 'https://')
    .replace(/hxxp:\/\//gi, 'http://')
    .replace(/\[\.\]/g, '.')
    .replace(/\(\.\)/g, '.');

  // Collapse dotted initialisms like S.B.I -> SBI, C.B.I -> CBI, K.Y.C -> KYC, T.R.A.I -> TRAI, and Q.R -> QR / G.Pay -> GPay
  s = s.replace(/\b(?:[A-Za-z]\.){2,}[A-Za-z]\b/g, (m) => m.replace(/\./g, ''));
  s = s.replace(/\bQ\.R\b/gi, 'QR').replace(/\bG\.Pay\b/gi, 'GPay');
  // Collapse asterisk obfuscations inside words: dr*gs -> drugs, H*D*F*C -> HDFC
  s = s.replace(/\b([A-Za-z])\*([A-Za-z])\*([A-Za-z])\*([A-Za-z])\b/g, '$1$2$3$4');
  s = s.replace(/\b([A-Za-z]{1,4})\*([A-Za-z]{1,5})\b/g, '$1u$2');
  // Collapse spaced single-letter words like "b l o c k e d" or "d i g i t a l  a r r e s t"
  s = s.replace(/\b(?:[A-Za-z]\s+){2,}[A-Za-z]\b/g, (m) => m.replace(/\s+/g, ''));
  // Common leetspeak substitutions (keep numbers standalone intact)
  s = s.replace(/\b[A-Za-z0-9@]{2,}\b/g, (tok) => {
    if (/^\d+$/.test(tok) || /^(rs|₹|inr|pm|am|a\/c|xx\d+|\d+gb|\d+th|\d+st|\d+nd|\d+rd)$/i.test(tok)) {
      return tok;
    }
    if (!/[A-Za-z]/.test(tok)) return tok;
    // Skip pure URL-like paths/hex hashes/refs
    if (/^(ref|od|awb|pnr|fd|clm|bf|hl|tx|id)\d+$/i.test(tok)) return tok;
    return tok
      .replace(/@/g, 'a')
      .replace(/0/g, 'o')
      .replace(/1/g, 'i')
      .replace(/3/g, 'e')
      .replace(/\$/g, 's');
  });
  // Fix common uppercase l-for-I bank homoglyph: lClCl -> ICICI
  s = s.replace(/\blClCl\b/g, 'ICICI').replace(/\bF-?I-?R\b/gi, 'FIR').replace(/\bK-Y-C\b/gi, 'KYC');
  return s;
}

/** Detect what kind of content the user pasted */
export function detectInputType(input: string): InputType {
  const trimmed = input.trim();
  if (!trimmed) return 'sms';

  const hasWhitespace = /\s/.test(trimmed);
  if (!hasWhitespace) {
    if (/^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(trimmed) || /^1800\d{6,8}$/.test(trimmed) || /^(1930|1909|1947|14448|1860\d{7})$/.test(trimmed)) {
      return 'phone';
    }
    if (/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z][a-zA-Z0-9]{1,24}$/.test(trimmed) && !/\.(com|in|org|net|co\.in|gov\.in)$/i.test(trimmed)) {
      return 'upi';
    }
    if (/^(hxxps?:\/\/|https?:\/\/)/i.test(trimmed) || /^(www\.)?[a-z0-9-]+(\[\.\]|\.)[a-z0-9.-]+(\/.*)?$/i.test(trimmed)) {
      return 'url';
    }
  }
  if (/^\+?[\d\s()-]{8,16}$/.test(trimmed) && trimmed.replace(/\D/g, '').length >= 4 && trimmed.replace(/\D/g, '').length <= 13) {
    return 'phone';
  }
  return 'sms';
}

function getRootDomain(hostname: string): string {
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  const parts = clean.split('.').filter(Boolean);
  if (parts.length <= 2) return clean;
  const lastTwo = parts.slice(-2).join('.');
  if (['co.in', 'gov.in', 'org.in', 'net.in', 'ac.in', 'nic.in', 'bank.in', 'co.uk'].includes(lastTwo)) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

function isDomainTrusted(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^www\./, '');
  // Explicitly block multi-tenant user-content subdomains from inheriting parent trust!
  if (UNTRUSTED_SUBDOMAINS.has(lower)) return false;
  for (const untrusted of UNTRUSTED_SUBDOMAINS) {
    if (lower.endsWith('.' + untrusted)) return false;
  }
  if (TRUSTED_DOMAINS.has(lower)) return true;
  if (lower.endsWith('.gov.in') || lower.endsWith('.nic.in') || lower.endsWith('.ac.in') || lower.endsWith('.bank.in')) {
    return true;
  }
  const root = getRootDomain(lower);
  if (TRUSTED_DOMAINS.has(root)) return true;
  for (const trusted of TRUSTED_DOMAINS) {
    if (lower.endsWith('.' + trusted)) {
      return true;
    }
  }
  return false;
}

function hasNonAsciiChars(str: string): boolean {
  return /[^\x00-\x7F]/.test(str);
}

/** Check brand impersonation on DNS label token boundaries to prevent substring false positives */
function hostnameMatchesBrandKeyword(hostname: string, keyword: string): boolean {
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  const labels = clean.split('.');
  // Multi-char brand tokens with hyphen are checked against full host label
  if (keyword.includes('-')) {
    return clean.includes(keyword);
  }
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Match exact token separated by start/end/hyphen/underscore/digit boundary
  const tokenRegex = new RegExp(`(?:^|[-_\\d])${escaped}(?:$|[-_\\d])`, 'i');
  // Longer distinctive brand names (>= 5 chars, like paytm, phonepe, indiapost, bluedart, delhivery, aadhaar, epfo, uidai)
  // can match inside concatenated phishing labels (e.g. "paytmkyc", "indiapostupdate", "epfoclaim"),
  // EXCEPT known natural-language collisions (like "amazonian", "amazonriver", "airtelaviv").
  if (keyword === 'amazon') {
    return labels.slice(0, -1).some((l) => tokenRegex.test(l) || /^amazon(pay|india|gift|prize|deal|parcel|refund|spin|flex|kyc)/.test(l));
  }
  if (keyword === 'airtel') {
    return labels.slice(0, -1).some((l) => tokenRegex.test(l) || /^airtel(free|5g|kyc|offer|gift|pay|recharge)/.test(l));
  }
  if (keyword === 'fastag') {
    return labels.slice(0, -1).some((l) => tokenRegex.test(l) || /^fastag[-_]?(kyc|update|recharge|toll|fix|verify|pay|app|help|card|portal|tag)/.test(l));
  }
  if (keyword.length >= 6) {
    return labels.slice(0, -1).some((l) => l.includes(keyword));
  }
  // Short keywords (<=5 chars: sbi, yono, hdfc, icici, pnb, gpay, bhim, npci, dtdc, dhl, jio, kbc, trai, rbi, cbi, epfo)
  // MUST match on a token boundary so words like "training", "trailhead", "bhimtal", "abhimanyu", "isbindia", "kbccollege", "jiobiosciences" never collide.
  return labels.slice(0, -1).some((l) => tokenRegex.test(l));
}

function isIpHostname(hostname: string): boolean {
  if (/^\[[0-9a-fA-F:]+\]$/.test(hostname)) return true;
  if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) return false;
  return hostname.split('.').every((octet) => {
    const n = Number(octet);
    return Number.isInteger(n) && n >= 0 && n <= 255;
  });
}

function parseUrlSafely(raw: string): URL | null {
  try {
    const refanged = raw
      .replace(/^hxxps:\/\//i, 'https://')
      .replace(/^hxxp:\/\//i, 'http://')
      .replace(/\[\.\]/g, '.')
      .replace(/\(\.\)/g, '.');
    const withScheme = /^https?:\/\//i.test(refanged) ? refanged : `http://${refanged}`;
    return new URL(withScheme);
  } catch {
    return null;
  }
}

/** Extract all URLs (refanging hxxp/[.] and avoiding UPI/email local parts like merchant.shop@aubank) */
function extractUrls(text: string): string[] {
  const found = new Set<string>();
  const refangedText = text
    .replace(/hxxps:\/\//gi, 'https://')
    .replace(/hxxp:\/\//gi, 'http://')
    .replace(/\[\.\]/g, '.')
    .replace(/\(\.\)/g, '.');

  // 1. Scheme-prefixed URLs
  const schemeMatches = refangedText.match(/https?:\/\/[^\s"'<>)\]]+/gi) || [];
  for (const m of schemeMatches) {
    const cleaned = m.replace(/[.,;:!?)'"`\]]+$/, '');
    if (cleaned.length > 7) found.add(cleaned);
  }

  // Mask UPI IDs & email addresses so bare-domain regex cannot match their local part (e.g. merchant.shop@aubank)
  const maskedForBare = refangedText.replace(/\b[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\b/g, (m) => ' '.repeat(m.length));

  // 2. Bare domains & IP URLs
  const bareRegex =
    /(?<![@/\w])((?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:\/[^\s"'<>)\]]*)?|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:in|com|co\.in|gov\.in|nic\.in|org\.in|net\.in|ac\.in|bank\.in|org|net|xyz|top|click|info|buzz|shop|site|online|live|icu|monster|cyou|rest|fit|vip|loan|win|club|work|link|support|cam|cfd|sbs|tk|ml|ga|cf|gq|pw|cc|zip|mov|fun|quest|store|today|world|space|pro|ly|gy|co|me|io|gl|at|id|ru|gd|do|ae|to|fr|sbi|bike|app|apk|autos|boats|bond|homes|gdn|lat|makeup|qpon|skin|surf|uno|wiki|ws|dev|so)(?:\/[^\s"'<>)\]]*)?)(?!@)/gi;

  let match: RegExpExecArray | null;
  while ((match = bareRegex.exec(maskedForBare)) !== null) {
    const raw = match[1].replace(/[.,;:!?)]+$/, '');
    const lower = raw.toLowerCase();
    if (/^(rs|mr|mrs|ms|dr|no|ref|amt|acc|a\/c|e\.g|i\.e)\./i.test(lower)) continue;
    // Skip plain filename like "debug.apk" or "WeddingCard.apk" from being treated as a host URL (handled by gen-apk-mention)
    if (/^[a-z0-9_-]+\.apk$/i.test(lower)) continue;

    let covered = false;
    for (const existing of found) {
      if (existing.toLowerCase().includes(lower)) {
        covered = true;
        break;
      }
    }
    if (!covered) {
      if (/^\d+\.\d+$/.test(raw)) continue;
      found.add(raw);
    }
  }
  return Array.from(found);
}

/** Extract UPI IDs (filter out standard email addresses) */
function extractUpiIds(text: string): string[] {
  // Mask scheme URLs containing @ (e.g. https://sbi.co.in@evil.xyz) so they aren't misread as UPI IDs
  const masked = text.replace(/https?:\/\/[^\s"'<>)\]]+/gi, (m) => ' '.repeat(m.length));
  const regex = /\b([a-zA-Z0-9._-]{2,64})@([a-zA-Z0-9][a-zA-Z0-9.-]{1,31})\b/g;
  const emailDomains = new Set([
    'gmail.com',
    'yahoo.com',
    'yahoo.in',
    'outlook.com',
    'hotmail.com',
    'icloud.com',
    'proton.me',
    'protonmail.com',
    'rediffmail.com',
    'live.com',
  ]);
  const found = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(masked)) !== null) {
    const full = match[0];
    const domain = match[2].toLowerCase();
    if (emailDomains.has(domain)) continue;
    if (domain.includes('.') && /\.(com|org|net|gov\.in|edu|co\.in|in|io|xyz|top)$/.test(domain)) {
      continue;
    }
    found.add(full);
  }
  return Array.from(found);
}

/** Extract Indian mobile & helpline numbers */
function extractPhones(text: string): string[] {
  // Mask non-Indian international numbers (e.g. +62 81234567890, +65 91234567)
  // so the 10-digit Indian mobile pattern does not slice a substring out of them.
  const masked = text.replace(/\+(?!91(?:[\s-]?\d{10}\b|\b))\d{1,3}[\s-]?\d[\d\s-]{5,14}\d/g, (m) => ' '.repeat(m.length));
  const regex =
    /(?<!\d)(?:(?:\+91|91|0)[\s-]?)?([6-9]\d{4}[\s-]?\d{5}|1800[\s-]?\d{3,4}[\s-]?\d{3,4}|1860[\s-]?\d{3}[\s-]?\d{4}|1930|1909|1947|14448)(?!\d)/g;
  const found = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(masked)) !== null) {
    const cleaned = match[0].trim();
    if (cleaned.replace(/\D/g, '').length >= 4) {
      found.add(cleaned);
    }
  }
  return Array.from(found);
}

/** Extract Indian currency amounts */
function extractAmounts(text: string): string[] {
  const regex = /(?:₹|rs\.?|inr)\s?\d{1,3}(?:,\d{2,3})*(?:\.\d{1,2})?(?:\s*(?:lakh|lac|crore|cr|k))?/gi;
  const found = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    found.add(match[0].trim());
  }
  return Array.from(found).slice(0, 6);
}

function inspectUrl(rawUrl: string, fullContextText: string): { entity: ExtractedUrlEntity; signals: SignalMatch[] } {
  const parsed = parseUrlSafely(rawUrl);
  const signals: SignalMatch[] = [];
  const riskNotes: string[] = [];

  if (!parsed) {
    const fallbackPunycode = rawUrl.includes('xn--') || hasNonAsciiChars(rawUrl);
    const fallbackApk = /\.apk(\b|$|\?|#)/i.test(rawUrl);
    if (fallbackPunycode) {
      riskNotes.push('Punycode / lookalike unicode characters');
      signals.push({
        id: `url-punycode-raw-${rawUrl}`,
        category: 'phishing_apk',
        weight: 64,
        severity: 'red',
        label: 'Homoglyph / punycode lookalike domain',
        explanation: 'Uses hidden international characters (xn--) to visually imitate a trusted website.',
        matchedText: rawUrl,
      });
    }
    if (fallbackApk) {
      riskNotes.push('Direct Android APK download');
      signals.push({
        id: `url-apk-raw-${rawUrl}`,
        category: 'phishing_apk',
        weight: 64,
        severity: 'red',
        label: 'Malicious APK download link',
        explanation: 'Direct .apk sideload link bypasses Play Store checks and can steal OTPs and banking access.',
        matchedText: rawUrl,
      });
    }
    if (riskNotes.length === 0) {
      riskNotes.push('Malformed URL');
    }

    return {
      entity: {
        raw: rawUrl,
        defanged: defangUrl(rawUrl),
        hostname: rawUrl,
        isTrusted: false,
        isShortener: false,
        isApk: fallbackApk,
        isIpAddress: false,
        isPunycode: fallbackPunycode,
        suspiciousTld: null,
        spoofedBrand: null,
        riskNotes,
      },
      signals,
    };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const fullPath = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const isUntrustedSub =
    UNTRUSTED_SUBDOMAINS.has(hostname) ||
    Array.from(UNTRUSTED_SUBDOMAINS).some((u) => hostname.endsWith('.' + u));
  const isTrusted = !isUntrustedSub && isDomainTrusted(hostname);
  const isShortener = SHORTENER_DOMAINS.has(hostname) || SHORTENER_DOMAINS.has(getRootDomain(hostname));
  const isIp = isIpHostname(hostname);
  const isApk = /\.apk(\b|$|\?|#)/i.test(parsed.pathname) || /\.apk(\b|$|\?|#)/i.test(rawUrl);
  const isPunycode = hostname.includes('xn--') || hasNonAsciiChars(hostname);
  const tldParts = hostname.split('.');
  const tld = tldParts.length > 1 ? tldParts[tldParts.length - 1] : '';
  const suspiciousTld = !isTrusted && !isIp && SUSPICIOUS_TLDS.has(tld) ? `.${tld}` : null;

  // Check brand spoofing / lookalike using label token boundaries
  let spoofedBrand: string | null = null;
  if (!isTrusted && !isUntrustedSub) {
    for (const brand of BRAND_KEYWORDS) {
      const isOfficial = brand.officialRoots.some((root) => hostname === root || hostname.endsWith('.' + root));
      if (!isOfficial && hostnameMatchesBrandKeyword(hostname, brand.keyword)) {
        spoofedBrand = brand.label;
        break;
      }
    }
    if (!spoofedBrand) {
      for (const typo of TYPOSQUAT_PATTERNS) {
        if (typo.pattern.test(rawUrl)) {
          spoofedBrand = typo.label;
          break;
        }
      }
    }
  }

  // Flag signals
  if (isApk && !isTrusted) {
    riskNotes.push('Direct Android APK download');
    signals.push({
      id: `url-apk-${hostname}`,
      category: 'phishing_apk',
      weight: 66,
      severity: 'red',
      label: 'Malicious APK download link',
      explanation: `Direct .apk sideload link (${defangUrl(hostname)}) bypasses Play Store checks and can steal OTPs and banking access.`,
      matchedText: rawUrl,
    });
  }

  if (isIp) {
    riskNotes.push('Raw IP address instead of domain');
    signals.push({
      id: `url-ip-${hostname}`,
      category: 'phishing_apk',
      weight: 64,
      severity: 'red',
      label: 'Raw IP-address URL',
      explanation: 'Banks, couriers, and government portals never host login pages on a raw numeric IP address.',
      matchedText: rawUrl,
    });
  }

  if (isPunycode) {
    riskNotes.push('Punycode / lookalike unicode characters');
    signals.push({
      id: `url-punycode-${hostname}`,
      category: 'phishing_apk',
      weight: 64,
      severity: 'red',
      label: 'Homoglyph / punycode lookalike domain',
      explanation: 'Uses hidden international characters (xn--) to visually imitate a trusted website.',
      matchedText: rawUrl,
    });
  }

  if (spoofedBrand) {
    riskNotes.push(`Impersonates ${spoofedBrand}`);
    signals.push({
      id: `url-spoof-${hostname}`,
      category: 'phishing_apk',
      weight: 66,
      severity: 'red',
      label: `Lookalike ${spoofedBrand} phishing domain`,
      explanation: `Contains "${spoofedBrand}" in an unofficial domain (${defangUrl(hostname)}).`,
      matchedText: rawUrl,
    });
  }

  if (suspiciousTld) {
    riskNotes.push(`High-abuse ${suspiciousTld} domain`);
    signals.push({
      id: `url-tld-${hostname}`,
      category: 'phishing_apk',
      weight: 34,
      severity: 'amber',
      label: `High-risk domain extension (${suspiciousTld})`,
      explanation: `Cheap disposable domains ending in ${suspiciousTld} are heavily abused for phishing and fake KYC sites.`,
      matchedText: rawUrl,
    });
  }

  if (isShortener) {
    riskNotes.push('Shortened link hides destination');
    signals.push({
      id: `url-short-${hostname}`,
      category: 'phishing_apk',
      weight: 36,
      severity: 'amber',
      label: 'Shortened / redirect URL hides destination',
      explanation: `Links via ${hostname} mask where you are actually going. Never tap unknown shortened links in bank or parcel SMS.`,
      matchedText: rawUrl,
    });
  }

  // Excessive hyphens or subdomains
  const hyphenCount = (hostname.match(/-/g) || []).length;
  const subdomainCount = Math.max(0, tldParts.length - 2);
  if (!isTrusted && !isUntrustedSub && !isIp && (hyphenCount >= 2 || subdomainCount >= 3)) {
    riskNotes.push(hyphenCount >= 2 ? 'Multiple hyphens in domain' : 'Excessive subdomains');
    signals.push({
      id: `url-structure-${hostname}`,
      category: 'phishing_apk',
      weight: 22,
      severity: 'amber',
      label: 'Deceptive domain structure',
      explanation: `Uses ${hyphenCount >= 2 ? `${hyphenCount} hyphens` : `${subdomainCount} nested subdomains`} to resemble a real service.`,
      matchedText: rawUrl,
    });
  }

  // Unencrypted HTTP with login/kyc/verify/pay path
  const isHttp = /^http:\/\//i.test(rawUrl);
  const sensitivePath =
    /(kyc|verify|login|signin|update|pan|aadhaar|bank|upi|refund|payment|bill|challan|reward|claim|parcel|address|wallet|pin|otp|fastag(?![a-z])|loan|bonus|task|earn|ed-|cbi-|trai-|cybercell|rto|docket|escrow|summons|appeal|sukanya|itr-|kbc|usdt|block-deal|portal|dossier|re-verify|secure|profile|nominee|decl|reactivate|track|drop|duty|slot|pincode|settle|fix|clear|subsidy|yojana|post|courier|customs)/i;

  if (!isTrusted && !isUntrustedSub && !isShortener && sensitivePath.test(`${hostname}${fullPath}`)) {
    const hasExplicitPhishKeyword =
      /(kyc|pan-?(?:fix|update|verify|link|card|alert)|aadhaar|challan|parivahan|fastag(?![a-z])|(?<![a-z])(?:sbi|hdfc|icici|axis|kotak|pnb|rto)(?![a-z])|paytm|phonepe|refund|parcel|redelivery|customs|duty|(?<![a-z])(?:ed-|cbi-|trai-|itr-)|cybercell|escrow|summons|kbc[-_](?:lottery|winner|prize|check|claim|portal|desk|lucky)|usdt|block-deal|loan-approv|cash-loan|tax-refund|bill-update|power-fix|merchant-vip|daily-rating|mall-task|task-bonus|hotel-rate|task-wallet|wealth-vip|winner-prize|solar-free|surya-solar|awas-apply|laptop-yojana|eshram|lpg-scheme|spin-win|free-jio|free-gb|jio-free|smartmeter|toll-check|cargo-val|rider-slot|courier-door|foreignpost|postal-desk|box-confirm|parcel-drop|power-desk|air-refund|bank-alert|re-verify|cif-desk|ledger-fix|nominee-form|dossier|annual-form|profile-check)/i;
    const hasGenericLureWord =
      /(verify|login|signin|update|reward|claim|secure|portal|account|bonus|wallet|otp|pin|bank)/i;
    const hasNonTrivialPath = parsed.pathname.length > 1 || parsed.search.length > 0;
    const targetText = `${hostname}${fullPath}`;
    const isExplicitPhish = hasExplicitPhishKeyword.test(targetText);
    const isGenericOnRootTld =
      suspiciousTld && !spoofedBrand && !isIp && !isApk && !isExplicitPhish && !hasNonTrivialPath;
    const isPhishWord = isExplicitPhish || (hasNonTrivialPath && hasGenericLureWord.test(targetText));
    const isGenericCautionOnly = isGenericOnRootTld || (suspiciousTld && !spoofedBrand && !isIp && !isApk && !isPhishWord);
    if (!isGenericCautionOnly && (isHttp || isPhishWord)) {
      const isSeverePath = isPhishWord;
      riskNotes.push(isSeverePath ? 'Targets login / KYC / payment action' : 'Unencrypted HTTP link on unverified domain');
      signals.push({
        id: `url-path-${hostname}`,
        category: 'phishing_apk',
        weight: isSeverePath ? (isHttp ? 36 : 32) : 20,
        severity: isSeverePath ? 'red' : 'amber',
        label: isHttp ? 'Insecure HTTP link asking for sensitive action' : 'Unofficial domain requesting sensitive action',
        explanation: `Points to a sensitive page (${isHttp ? 'unencrypted HTTP' : 'unverified domain'}) commonly used to steal credentials.`,
        matchedText: rawUrl,
      });
    }
  } else if (isHttp && !isTrusted && !isUntrustedSub && !isShortener) {
    riskNotes.push('Unencrypted HTTP link');
    signals.push({
      id: `url-http-${hostname}`,
      category: 'phishing_apk',
      weight: 16,
      severity: 'amber',
      label: 'Unencrypted HTTP connection',
      explanation: 'Uses http:// instead of secure https://, which legitimate banks and portals avoid.',
      matchedText: rawUrl,
    });
  }

  // Misleading @ inside URL (user-info trick: https://sbi.co.in@evil.xyz)
  if (parsed.username || rawUrl.includes('@')) {
    const atIndex = rawUrl.indexOf('@');
    if (atIndex > 0 && /^https?:\/\//i.test(rawUrl)) {
      riskNotes.push('URL contains @ redirect trick');
      signals.push({
        id: `url-userinfo-${hostname}`,
        category: 'phishing_apk',
        weight: 66,
        severity: 'red',
        label: 'Deceptive "@" URL redirect trick',
        explanation: 'Everything before "@" is ignored by browsers; the real site is after the "@".',
        matchedText: rawUrl,
      });
    }
  }

  // Free hosting / Google Sites / Docs / Drive / Forms phishing abuse
  const freeHosting =
    /(ngrok|vercel\.app|netlify\.app|web\.app|firebaseapp\.com|pages\.dev|workers\.dev|github\.io|blogspot\.com|sites\.google\.com|docs\.google\.com|drive\.google\.com|script\.google\.com|storage\.googleapis\.com|forms\.gle|weebly\.com|wixsite\.com|duckdns\.org|000webhostapp\.com|glitch\.me|replit\.app|surge\.sh)/i;
  const freeHostContext = `${hostname}${fullPath} ${fullContextText.toLowerCase()}`;
  const isFormShortener = hostname === 'forms.gle';
  const freeHostScamContext =
    /(kyc|pan\b|aadhaar|sbi|hdfc|icici|axis|kotak|pnb|paytm|phonepe|fastag|challan|cbi|\bed\b|trai|loan|task|earn|bonus|refund|parcel|indiapost|fedex|delhivery|bescom|msedcl|igl|court|affidavit|sukanya|block|verify|itr|otp|cvv|pin\b|suspend|freeze|seize|arrest|customs|duty|salary|deposit|upi|bank|account|electricity|power|gas|disconnect|prize|winner|lottery|kbc|subsidy|yojana)/i;
  if (
    freeHosting.test(hostname) &&
    (isFormShortener ? freeHostScamContext.test(freeHostContext) : sensitivePath.test(freeHostContext) || freeHostScamContext.test(freeHostContext))
  ) {
    riskNotes.push('Sensitive form on free hosting / multi-tenant platform');
    signals.push({
      id: `url-freehost-${hostname}`,
      category: 'phishing_apk',
      weight: 64,
      severity: 'red',
      label: 'Credential / scam page on free hosting platform',
      explanation: `Real banks and government offices do not host KYC, summons, or payment forms on ${hostname}.`,
      matchedText: rawUrl,
    });
  }

  return {
    entity: {
      raw: rawUrl,
      defanged: defangUrl(rawUrl),
      hostname,
      isTrusted,
      isShortener,
      isApk,
      isIpAddress: isIp,
      isPunycode,
      suspiciousTld,
      spoofedBrand,
      riskNotes,
    },
    signals,
  };
}

function inspectUpi(upi: string, isStandalone: boolean): { entity: ExtractedUpiEntity; signals: SignalMatch[] } {
  const [localPart = '', handleRaw = ''] = upi.split('@');
  const handle = handleRaw.toLowerCase();
  const isKnownHandle = KNOWN_UPI_HANDLES.has(handle);
  const isCautionLocal = CAUTION_UPI_LOCAL_WORDS.test(localPart);
  const isStrongHighRiskLocal =
    /(refund|cashback|prize|winner|lottery|kbc|kyc|officer|police|cbi|trai|customs|arrest|challan|penalty|fine|rto|loan|deposit|escrow|summons|army|olx|bonus|reward|double|profit|vip|task|earn|freeze|unblock|claim|subsidy|yojana|tax)/i.test(
      localPart
    );
  const isHighRiskLocal = isStrongHighRiskLocal || (!isCautionLocal && SUSPICIOUS_UPI_LOCAL_WORDS.test(localPart));
  const signals: SignalMatch[] = [];
  let riskNote: string | null = null;

  if (isHighRiskLocal) {
    riskNote = 'Uses deceptive lure wording (refund / KYC / prize / officer) in UPI handle';
    signals.push({
      id: `upi-local-${upi}`,
      category: 'upi_collect',
      weight: isStandalone ? 64 : 58,
      severity: 'red',
      label: 'Deceptive UPI ID name',
      explanation: `The ID "${defangUpi(upi)}" uses words like refund, KYC, prize, or officer. Real agencies do not collect via personal-looking deceptive IDs.`,
      matchedText: upi,
    });
  } else if (isCautionLocal) {
    riskNote = 'Generic support / billing UPI handle';
    signals.push({
      id: `upi-generic-support-${upi}`,
      category: 'upi_collect',
      weight: 36,
      severity: 'amber',
      label: 'Unverified support / billing UPI handle',
      explanation: `The ID "${defangUpi(upi)}" uses a generic support/billing name. Confirm the official verified merchant name inside your UPI app before paying.`,
      matchedText: upi,
    });
  }

  if (!isKnownHandle) {
    const isSuspiciousFakeHandle = /(fake|scam|fraud|gov|rbi|npci|tax|police|cbi|kyc|claim|refund|prize)/i.test(handle);
    riskNote =
      riskNote ??
      (isSuspiciousFakeHandle
        ? `Suspicious / likely fake UPI provider handle (@${handle})`
        : 'Uncommon or unrecognized UPI provider handle');
    signals.push({
      id: `upi-handle-${upi}`,
      category: 'upi_collect',
      weight: isSuspiciousFakeHandle ? 38 : 16,
      severity: 'amber',
      label: isSuspiciousFakeHandle ? `Suspicious / fake UPI handle (@${handle})` : `Unfamiliar UPI handle (@${handle})`,
      explanation: isSuspiciousFakeHandle
        ? `The handle "@${handle}" is not a real NPCI/bank PSP handle and uses deceptive official-sounding or scam wording.`
        : 'Double-check the verified beneficiary name displayed in your UPI app before paying.',
      matchedText: upi,
    });
  }

  return {
    entity: {
      raw: upi,
      defanged: defangUpi(upi),
      handle: `@${handle}`,
      isKnownHandle,
      isSuspiciousLocal: isHighRiskLocal || isCautionLocal,
      riskNote,
    },
    signals,
  };
}

/** Merge overlapping highlight spans, keeping highest severity */
function buildHighlights(text: string, rawSpans: HighlightSpan[]): HighlightSpan[] {
  if (rawSpans.length === 0) return [];
  const sorted = [...rawSpans].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (a.severity !== b.severity) return a.severity === 'red' ? -1 : 1;
    return b.end - a.end;
  });
  const merged: HighlightSpan[] = [];
  for (const span of sorted) {
    const validStart = Math.max(0, Math.min(text.length, span.start));
    const validEnd = Math.max(validStart, Math.min(text.length, span.end));
    if (validEnd <= validStart) continue;
    const last = merged[merged.length - 1];
    if (!last || validStart >= last.end) {
      merged.push({ ...span, start: validStart, end: validEnd });
    } else if (span.severity === 'red' && last.severity === 'amber') {
      merged[merged.length - 1] = {
        start: Math.min(last.start, validStart),
        end: Math.max(last.end, validEnd),
        text: text.slice(Math.min(last.start, validStart), Math.max(last.end, validEnd)),
        severity: 'red',
        label: span.label,
        explanation: span.explanation,
      };
    } else if (validEnd > last.end) {
      last.end = validEnd;
      last.text = text.slice(last.start, last.end);
    }
  }
  return merged;
}

/** Pure deterministic, 100% local heuristic scam & phishing analyser (v2) */
export function analyseInput(rawInput: string): AnalysisResult {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const input = rawInput.trim();
  const inputType = detectInputType(input);

  if (!input) {
    return {
      input: '',
      inputType: 'sms',
      riskScore: 0,
      verdict: 'safe',
      verdictLabel: 'Looks Safe',
      primaryCategory: CATEGORY_META.safe,
      detectedCategories: [],
      signals: [],
      entities: { urls: [], upiIds: [], phones: [], amounts: [] },
      highlights: [],
      recommendations: CATEGORY_META.safe.advice,
      hasProtectiveNotice: false,
      scanDurationMs: 0,
      timestamp: Date.now(),
    };
  }

  const normalized = normalizeText(input);
  const signals: SignalMatch[] = [];
  const rawHighlights: HighlightSpan[] = [];
  const categoryScores: Record<ScamCategoryId, number> = {
    safe: 0,
    kyc_bank: 0,
    electricity_utility: 0,
    digital_arrest: 0,
    courier_parcel: 0,
    upi_collect: 0,
    job_task: 0,
    lottery_investment: 0,
    phishing_apk: 0,
  };

  const hasProtectiveNotice = PROTECTIVE_DISCLAIMER_PATTERN.test(input);
  const isAdvisoryOrMeta = ADVISORY_OR_META_PATTERN.test(input);
  const isBenignContext = BENIGN_CONTEXT_PATTERN.test(input);

  // 1. Extract entities
  const urlStrings = extractUrls(input);
  const upiStrings = extractUpiIds(input);
  const phones = extractPhones(input);
  const amounts = extractAmounts(input);

  const urlEntities: ExtractedUrlEntity[] = [];
  let hasTrustedUrl = false;
  let hasRiskyUrl = false;

  for (const u of urlStrings) {
    const inspection = inspectUrl(u, normalized);
    urlEntities.push(inspection.entity);
    if (inspection.entity.isTrusted) {
      hasTrustedUrl = true;
    }
    if (inspection.signals.length > 0) {
      hasRiskyUrl = true;
      for (const sig of inspection.signals) {
        signals.push(sig);
        categoryScores[sig.category] += sig.weight;
      }
      const idx = input.indexOf(u);
      if (idx !== -1) {
        const worstSeverity = inspection.signals.some((s) => s.severity === 'red') ? 'red' : 'amber';
        rawHighlights.push({
          start: idx,
          end: idx + u.length,
          text: u,
          severity: worstSeverity,
          label: inspection.signals[0].label,
          explanation: inspection.signals.map((s) => s.explanation).join(' '),
        });
      }
    }
  }

  const isQrPaymentContext = /^UPI QR payment request detected\./i.test(input);
  const upiEntities: ExtractedUpiEntity[] = [];
  for (const upi of upiStrings) {
    const inspection = inspectUpi(upi, inputType === 'upi' || isQrPaymentContext);
    upiEntities.push(inspection.entity);
    for (const sig of inspection.signals) {
      signals.push(sig);
      categoryScores[sig.category] += sig.weight;
      const idx = input.indexOf(upi);
      if (idx !== -1) {
        rawHighlights.push({
          start: idx,
          end: idx + upi.length,
          text: upi,
          severity: sig.severity,
          label: sig.label,
          explanation: sig.explanation,
        });
      }
    }
  }

  // Strip verified trusted URLs before text-impersonation regex matching (prevents trai.gov.in false positive)
  let textForRules = input;
  let normForRules = normalized;
  for (const ue of urlEntities) {
    if (ue.isTrusted) {
      textForRules = textForRules.split(ue.raw).join(' ');
      normForRules = normForRules.split(ue.raw).join(' ');
    }
  }

  // 2. Run weighted regex heuristic rules (skip text scam rules on genuine advisory/meta/benign context if no risky URL)
  if (!((isAdvisoryOrMeta || isBenignContext) && !hasRiskyUrl)) {
    for (const rule of HEURISTIC_RULES) {
      if (rule.excludeIfTextMatches && (rule.excludeIfTextMatches.test(input) || rule.excludeIfTextMatches.test(normalized))) {
        continue;
      }
      if (rule.pattern.global || rule.pattern.sticky) {
        rule.pattern.lastIndex = 0;
      }
      let match = rule.pattern.exec(textForRules);
      if (!match && rule.matchNormalized) {
        if (rule.pattern.global || rule.pattern.sticky) {
          rule.pattern.lastIndex = 0;
        }
        match = rule.pattern.exec(normForRules);
      }
      if (match) {
        const matchedText = match[0];
        signals.push({
          id: rule.id,
          label: rule.label,
          explanation: rule.explanation,
          weight: rule.weight,
          severity: rule.severity,
          category: rule.category,
          matchedText,
        });
        categoryScores[rule.category] += rule.weight;
        const idx = input.indexOf(matchedText);
        if (idx !== -1) {
          rawHighlights.push({
            start: idx,
            end: idx + matchedText.length,
            text: matchedText,
            severity: rule.severity,
            label: rule.label,
            explanation: rule.explanation,
          });
        }
      }
    }
  }

  // 3. Cross-signal amplification (real scams combine multiple tactics)
  const hasPersonalPhone = phones.some((p) => !/^(?:\+?91[\s-]?)?(?:1800|1860|1930|1909|1947|14448)/.test(p.replace(/[\s-]/g, '')));
  const hasRedScamSignal = signals.some((s) => s.severity === 'red' && !s.id.startsWith('caution-'));
  const hasSpecificScamSignal =
    hasRedScamSignal &&
    (categoryScores.kyc_bank > 0 ||
      categoryScores.electricity_utility > 0 ||
      categoryScores.digital_arrest > 0 ||
      categoryScores.courier_parcel > 0 ||
      categoryScores.upi_collect > 0 ||
      categoryScores.job_task > 0 ||
      categoryScores.lottery_investment > 0);

  if (hasPersonalPhone && hasSpecificScamSignal && !hasTrustedUrl && !isAdvisoryOrMeta && !isBenignContext) {
    const bonusWeight = 26;
    signals.push({
      id: 'combo-personal-number',
      category: 'kyc_bank',
      weight: bonusWeight,
      severity: 'amber',
      label: 'Personal mobile number with urgent claim',
      explanation: 'Pairs an alarming notice with a personal 10-digit mobile number instead of an official 1800 toll-free helpline.',
    });
    const phone = phones.find((p) => !/^(?:\+?91[\s-]?)?(?:1800|1860|1930|1909|1947|14448)/.test(p.replace(/[\s-]/g, '')));
    if (phone) {
      const idx = input.indexOf(phone);
      if (idx !== -1) {
        rawHighlights.push({
          start: idx,
          end: idx + phone.length,
          text: phone,
          severity: 'amber',
          label: 'Personal mobile number',
          explanation: 'Banks, DISCOMs, and police do not direct citizens to personal 10-digit numbers in urgent alerts.',
        });
      }
    }
  }

  // Handle pure phone number input gracefully
  if (inputType === 'phone' && signals.length === 0) {
    const digits = input.replace(/\D/g, '');
    const isOfficialHelpline = /^(1800|1860|1930|1909|1947|14448)/.test(digits);
    if (!isOfficialHelpline) {
      signals.push({
        id: 'phone-info',
        category: 'safe',
        weight: 10,
        severity: 'amber',
        label: 'Phone number only',
        explanation: 'Local analysis cannot look up live caller reputation without uploading the number. Verify unknown callers on Sanchar Saathi Chakshu or Truecaller.',
      });
    }
  }

  // 4. Calculate total risk score with calibrated rules
  let rawScore = signals.reduce((sum, s) => sum + s.weight, 0);

  if (urlEntities.length === 1 && signals.filter((s) => s.id.startsWith('url-')).length >= 3) {
    rawScore = Math.min(100, rawScore * 0.9 + 10);
  }

  const hasStrongScamTrap =
    hasRiskyUrl ||
    hasPersonalPhone ||
    signals.some((s) =>
      [
        'kyc-ask-otp-cvv',
        'kyc-account-suspend',
        'da-digital-arrest',
        'da-fir-warrant',
        'upi-pin-to-receive',
        'upi-scan-qr-to-receive',
        'utility-remote-access',
        'gen-apk-mention',
        'job-prepaid-deposit',
        'lot-sextortion-blackmail',
      ].includes(s.id)
    );

  const isLikelyLegitOtpOrAlert =
    !hasStrongScamTrap &&
    /\b(otp|one\s*time\s*password|debited\s+(by|for|with)|credited\s+(by|with)|available\s+balance|avl\.?\s*bal|order\s*(confirmed|shipped|delivered|placed)|arriving\s+today|out\s+for\s+delivery|pnr|ticket\s+booked|bill\s+payment\s+received|thank\s+you\s+for\s+paying|statement\s+is\s+ready)\b/i.test(
      input
    );

  if (hasProtectiveNotice && !hasRiskyUrl && categoryScores.upi_collect < 40 && categoryScores.digital_arrest < 40) {
    rawScore = Math.max(0, rawScore - 18);
  }

  if (
    isLikelyLegitOtpOrAlert &&
    (hasTrustedUrl || urlEntities.length === 0) &&
    categoryScores.electricity_utility < 30 &&
    categoryScores.digital_arrest < 30 &&
    categoryScores.upi_collect < 30 &&
    categoryScores.job_task < 30 &&
    categoryScores.lottery_investment < 30
  ) {
    rawScore = Math.min(rawScore, 18);
  }

  if (hasTrustedUrl && !hasRiskyUrl && !hasPersonalPhone && signals.every((s) => s.weight <= 30)) {
    rawScore = Math.min(rawScore, 22);
  }

  // Guarantee high-confidence traps hit high risk (60+)
  const hasCriticalSingleTrap =
    signals.some((s) =>
      [
        'da-digital-arrest',
        'da-fir-warrant',
        'da-verification-transfer',
        'upi-pin-to-receive',
        'upi-scan-qr-to-receive',
        'upi-collect-request',
        'upi-olx-army',
        'utility-remote-access',
        'gen-apk-mention',
        'job-prepaid-deposit',
        'lot-sextortion-blackmail',
        'lot-recovery-matrimonial-ticket',
      ].includes(s.id)
    ) ||
    signals.some((s) => s.id.startsWith('url-apk-')) ||
    signals.some((s) => s.id.startsWith('url-spoof-')) ||
    signals.some((s) => s.id.startsWith('url-punycode-')) ||
    signals.some((s) => s.id.startsWith('url-userinfo-')) ||
    signals.some((s) => s.id.startsWith('url-ip-')) ||
    signals.some((s) => s.id.startsWith('url-freehost-'));

  if (hasCriticalSingleTrap && rawScore < 65) {
    rawScore = 68;
  }

  // Bank / regulatory urgent notice paired with a shortened link (hides phishing destination)
  const hasShortener = urlEntities.some((u) => u.isShortener);
  const isUrgentBankWithShortener =
    hasShortener &&
    !hasTrustedUrl &&
    !isAdvisoryOrMeta &&
    !isBenignContext &&
    /\b(sbi|hdfc|icici|axis|kotak|pnb|bob|bank\s+of\s+baroda|canara|yes\s*bank|indusind|idfc|union\s+bank|uco\s+bank|indian\s+bank|federal\s+bank|paytm|phonepe|gpay|fastag|aadhaar|pan\s+card|income\s+tax|challan|parivahan)\b/i.test(
      input
    ) &&
    /\b(urgent|notice|alert|verify|update|suspended?|blocked?|hold|review\s+details|immediately|expire|deactivat|frozen|restrict|pending)\b/i.test(
      input
    );
  if (isUrgentBankWithShortener && rawScore < 64) {
    rawScore = 64;
  }

  // Standalone shortener without explicit high-risk scam rule stays in Caution (30-59)
  const hasHighRiskRule = signals.some((s) => s.severity === 'red') || isUrgentBankWithShortener;
  const onlyShortener =
    urlEntities.length > 0 &&
    urlEntities.every((u) => u.isShortener && !u.isApk && !u.spoofedBrand && !u.isPunycode && !u.isIpAddress) &&
    !hasHighRiskRule;
  if (onlyShortener) {
    if (rawScore < 32) rawScore = 36;
    if (rawScore >= 60) rawScore = 52;
  }

  // Standalone unverified risky-TLD URL without spoof/sensitive path/red rule stays in Caution (30-59)
  const standaloneCautionDomain =
    inputType === 'url' &&
    !hasHighRiskRule &&
    urlEntities.some((u) => u.suspiciousTld && !u.spoofedBrand && !u.isApk && !u.isIpAddress && !u.isPunycode);
  if (standaloneCautionDomain) {
    rawScore = Math.max(38, Math.min(54, rawScore));
  }

  // Cap pure Caution-only signals (incl. mild HTTP/promo links without red traps) cleanly inside Caution (30-59)
  const hasOnlyCautionSignals =
    signals.length > 0 &&
    !hasHighRiskRule &&
    signals.every(
      (s) =>
        s.id.startsWith('caution-') ||
        s.id.startsWith('upi-generic-support-') ||
        s.id.startsWith('url-short-') ||
        s.id.startsWith('url-tld-') ||
        s.id.startsWith('url-structure-') ||
        s.id.startsWith('url-http-') ||
        s.id.startsWith('url-path-') ||
        s.id === 'gen-urgency-pressure' ||
        s.id === 'gen-generic-greeting-cta' ||
        s.id === 'parcel-india-post-spoof'
    );
  if (hasOnlyCautionSignals && rawScore >= 60) {
    rawScore = 52;
  }

  const riskScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  // 5. Verdict
  let verdict: Verdict;
  let verdictLabel: string;
  if (riskScore >= 60) {
    verdict = 'high_risk';
    verdictLabel = 'High Risk — Likely Scam';
  } else if (riskScore >= 30) {
    verdict = 'suspicious';
    verdictLabel = 'Be Careful';
  } else {
    verdict = 'safe';
    verdictLabel = 'Looks Safe';
  }

  // 6. Pick primary & secondary categories
  const detectedCategories = (Object.entries(categoryScores) as Array<[ScamCategoryId, number]>)
    .filter(([cat, score]) => cat !== 'safe' && score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, score]) => ({ meta: CATEGORY_META[cat], score }));

  const primaryCategory =
    verdict === 'safe' || detectedCategories.length === 0 ? CATEGORY_META.safe : detectedCategories[0].meta;

  // 7. Build tailored recommendations
  const recommendations = [...primaryCategory.advice];
  if (verdict === 'high_risk' && primaryCategory.id !== 'phishing_apk' && urlEntities.some((u) => u.isApk)) {
    recommendations.unshift('DO NOT install any .apk file attached or linked here — it can compromise your entire phone.');
  }
  if (verdict === 'high_risk' && !recommendations.some((r) => r.includes('1930'))) {
    recommendations.push('If you already lost money, immediately call the National Cyber Crime Helpline at 1930 or report at cybercrime.gov.in.');
  }

  signals.sort((a, b) => b.weight - a.weight);

  const highlights = buildHighlights(input, rawHighlights);
  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const scanDurationMs = Math.max(0.1, Number((endTime - startTime).toFixed(2)));

  return {
    input,
    inputType,
    riskScore,
    verdict,
    verdictLabel,
    primaryCategory,
    detectedCategories,
    signals,
    entities: {
      urls: urlEntities,
      upiIds: upiEntities,
      phones,
      amounts,
    },
    highlights,
    recommendations: Array.from(new Set(recommendations)).slice(0, 5),
    hasProtectiveNotice,
    scanDurationMs,
    timestamp: Date.now(),
  };
}
