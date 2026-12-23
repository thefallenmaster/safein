import type { AnalysisResult } from './analyser.ts';
import { OFFICIAL_DIRECTORY } from './officialDirectory.ts';
import { KNOWN_UPI_HANDLES, SUSPICIOUS_UPI_LOCAL_WORDS, CAUTION_UPI_LOCAL_WORDS } from './rules.ts';

export type PhoneVerificationStatus =
  | 'official_verified'
  | 'valid_indian_mobile_unverified_sim'
  | 'international_unverified'
  | 'invalid_format'
  | 'dummy_or_placeholder';

export interface PhoneExistenceCheck {
  raw: string;
  normalized: string;
  isValidFormat: boolean;
  canExistInIndia: boolean;
  isOfficialHelpline: boolean;
  officialMatch: string | null;
  status: PhoneVerificationStatus;
  riskFlag: string | null;
  registryNote: string;
}

export type UpiVerificationStatus =
  | 'valid_known_psp_unverified_account'
  | 'valid_unknown_psp_unverified'
  | 'deceptive_lure_vpa'
  | 'invalid_format'
  | 'email_not_upi';

export interface UpiExistenceCheck {
  raw: string;
  localPart: string;
  handle: string;
  isValidFormat: boolean;
  existsInPspRegistry: boolean;
  isDeceptiveLocal: boolean;
  isCautionLocal: boolean;
  status: UpiVerificationStatus;
  riskFlag: string | null;
  registryNote: string;
}

export interface DomainExistenceCheck {
  raw: string;
  hostname: string;
  dnsStatus: 'resolved' | 'nxdomain' | 'skipped' | 'error';
  ipAddresses: string[];
  hasMx: boolean;
}

export interface PreReportVerification {
  checkedAt: number;
  phones: PhoneExistenceCheck[];
  upiIds: UpiExistenceCheck[];
  domains: DomainExistenceCheck[];
  summary: {
    totalChecked: number;
    validPhones: number;
    invalidOrDummyPhones: number;
    officialHelplines: number;
    validKnownPspUpis: number;
    unknownOrInvalidUpis: number;
    deceptiveUpis: number;
    resolvedDomains: number;
    nonExistentDomains: number;
  };
}

const EMAIL_DOMAINS = new Set([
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

// Build lookup of known official helplines from officialDirectory.ts
const OFFICIAL_NUMBER_MAP = new Map<string, string>();
for (const entry of OFFICIAL_DIRECTORY) {
  for (const part of entry.helpline.split('/')) {
    const digits = part.replace(/\D/g, '');
    if (digits.length >= 4) {
      OFFICIAL_NUMBER_MAP.set(digits, entry.name);
    }
  }
}
OFFICIAL_NUMBER_MAP.set('1909', 'TRAI DND Helpline');
OFFICIAL_NUMBER_MAP.set('14448', 'RBI Ombudsman Helpline');
OFFICIAL_NUMBER_MAP.set('1930', 'National Cyber Crime Helpline (NCRP)');
OFFICIAL_NUMBER_MAP.set('1947', 'UIDAI (Aadhaar)');

function isDummyTenDigit(ten: string): boolean {
  if (/^(\d)\1{9}$/.test(ten)) return true; // 9999999999, 8888888888, etc.
  if (ten === '1234567890' || ten === '9876543210' || ten === '0123456789') return true;
  if (/^(\d\d)\1{4}$/.test(ten)) return true; // 9898989898, 7070707070
  if (/^(\d)\1{5}\d{4}$/.test(ten)) return true; // 9999991234
  if (/^[6-9]0{7,9}\d*$/.test(ten)) return true; // 9000000000, 9000000001
  return false;
}

/** Validate whether a phone number can exist under the Indian numbering plan / official directory */
export function verifyPhoneExistence(rawPhone: string): PhoneExistenceCheck {
  const trimmed = rawPhone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');

  // Check exact official directory helpline match first
  const officialMatch = OFFICIAL_NUMBER_MAP.get(digits) ?? null;
  if (officialMatch) {
    return {
      raw: trimmed,
      normalized: digits,
      isValidFormat: true,
      canExistInIndia: true,
      isOfficialHelpline: true,
      officialMatch,
      status: 'official_verified',
      riskFlag: null,
      registryNote: `Matched official directory entry: ${officialMatch}.`,
    };
  }

  // Indian toll-free / service numbers (1800/1860)
  if (/^(?:1800\d{6,8}|1860\d{7})$/.test(digits)) {
    return {
      raw: trimmed,
      normalized: digits,
      isValidFormat: true,
      canExistInIndia: true,
      isOfficialHelpline: true,
      officialMatch: 'Indian toll-free / enterprise helpline range',
      status: 'official_verified',
      riskFlag: null,
      registryNote: 'Matches valid Indian toll-free (1800/1860) allocation range.',
    };
  }

  // International non-India numbers
  if (hasPlus && !digits.startsWith('91') && digits.length >= 8 && digits.length <= 15) {
    return {
      raw: trimmed,
      normalized: `+${digits}`,
      isValidFormat: true,
      canExistInIndia: false,
      isOfficialHelpline: false,
      officialMatch: null,
      status: 'international_unverified',
      riskFlag: 'International number outside Indian (+91) numbering plan',
      registryNote: 'Valid international format; live carrier existence cannot be verified offline.',
    };
  }

  // Strip Indian country/trunk prefix
  let ten = digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    ten = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    ten = digits.slice(1);
  }

  if (ten.length !== 10 || !/^[6-9]\d{9}$/.test(ten)) {
    return {
      raw: trimmed,
      normalized: digits,
      isValidFormat: false,
      canExistInIndia: false,
      isOfficialHelpline: false,
      officialMatch: null,
      status: 'invalid_format',
      riskFlag: 'Does not match a valid Indian 10-digit mobile number (must start with 6–9)',
      registryNote: 'Invalid Indian numbering plan format; number cannot be an active Indian mobile SIM.',
    };
  }

  if (isDummyTenDigit(ten)) {
    return {
      raw: trimmed,
      normalized: `+91${ten}`,
      isValidFormat: true,
      canExistInIndia: false,
      isOfficialHelpline: false,
      officialMatch: null,
      status: 'dummy_or_placeholder',
      riskFlag: 'Repeating / sequential dummy mobile number pattern',
      registryNote: 'Matches placeholder/non-allocated pattern rather than a typical active subscriber number.',
    };
  }

  return {
    raw: trimmed,
    normalized: `+91${ten}`,
    isValidFormat: true,
    canExistInIndia: true,
    isOfficialHelpline: false,
    officialMatch: null,
    status: 'valid_indian_mobile_unverified_sim',
    riskFlag: null,
    registryNote: 'Valid Indian mobile format (6–9 series). Live SIM registration status requires a telecom/DoT API (not publicly available).',
  };
}

/** Validate UPI VPA syntax, real NPCI/PSP handle registry membership, and deceptive wording */
export function verifyUpiExistence(rawUpi: string): UpiExistenceCheck {
  const trimmed = rawUpi.trim();
  const atCount = (trimmed.match(/@/g) || []).length;
  if (atCount !== 1) {
    return {
      raw: trimmed,
      localPart: '',
      handle: '',
      isValidFormat: false,
      existsInPspRegistry: false,
      isDeceptiveLocal: false,
      isCautionLocal: false,
      status: 'invalid_format',
      riskFlag: 'Malformed UPI ID (must contain exactly one "@")',
      registryNote: 'Invalid NPCI VPA syntax; cannot exist on UPI.',
    };
  }

  const [localPart = '', handleRaw = ''] = trimmed.split('@');
  const handle = handleRaw.toLowerCase();

  if (EMAIL_DOMAINS.has(handle) || (handle.includes('.') && /\.(com|org|net|gov\.in|edu|co\.in|in|io|xyz|top)$/.test(handle))) {
    return {
      raw: trimmed,
      localPart,
      handle,
      isValidFormat: false,
      existsInPspRegistry: false,
      isDeceptiveLocal: false,
      isCautionLocal: false,
      status: 'email_not_upi',
      riskFlag: 'Looks like an email address rather than a UPI VPA',
      registryNote: 'Domain contains email/web TLD; not a valid NPCI UPI handle.',
    };
  }

  const validSyntax = /^[a-zA-Z0-9._-]{2,64}$/.test(localPart) && /^[a-zA-Z][a-zA-Z0-9]{1,24}$/.test(handle);
  if (!validSyntax) {
    return {
      raw: trimmed,
      localPart,
      handle,
      isValidFormat: false,
      existsInPspRegistry: false,
      isDeceptiveLocal: false,
      isCautionLocal: false,
      status: 'invalid_format',
      riskFlag: 'Invalid characters or length in UPI ID',
      registryNote: 'Fails NPCI VPA format rules; cannot exist on UPI.',
    };
  }

  const existsInPspRegistry = KNOWN_UPI_HANDLES.has(handle);
  const isCautionLocal = CAUTION_UPI_LOCAL_WORDS.test(localPart);
  const isStrongHighRiskLocal =
    /(refund|cashback|prize|winner|lottery|kbc|kyc|officer|police|cbi|trai|customs|arrest|challan|penalty|fine|rto|loan|deposit|escrow|summons|army|olx|bonus|reward|double|profit|vip|task|earn|freeze|unblock|claim|subsidy|yojana|tax)/i.test(
      localPart
    );
  const isDeceptiveLocal = isStrongHighRiskLocal || (!isCautionLocal && SUSPICIOUS_UPI_LOCAL_WORDS.test(localPart));

  if (isDeceptiveLocal) {
    return {
      raw: trimmed,
      localPart,
      handle,
      isValidFormat: true,
      existsInPspRegistry,
      isDeceptiveLocal: true,
      isCautionLocal: false,
      status: 'deceptive_lure_vpa',
      riskFlag: existsInPspRegistry
        ? `Deceptive lure VPA on real PSP handle @${handle}`
        : `Deceptive lure VPA on unrecognized/fake handle @${handle}`,
      registryNote: existsInPspRegistry
        ? `Handle @${handle} is a real NPCI/PSP bank handle; live account-holder existence requires a licensed PSP/NPCI VPA API.`
        : `Handle @${handle} is NOT in the known NPCI/PSP bank handle registry.`,
    };
  }

  if (!existsInPspRegistry) {
    const isSuspiciousFakeHandle = /(fake|scam|fraud|gov|rbi|npci|tax|police|cbi|kyc|claim|refund|prize)/i.test(handle);
    return {
      raw: trimmed,
      localPart,
      handle,
      isValidFormat: true,
      existsInPspRegistry: false,
      isDeceptiveLocal: false,
      isCautionLocal,
      status: 'valid_unknown_psp_unverified',
      riskFlag: isSuspiciousFakeHandle
        ? `Suspicious / likely fake PSP handle @${handle} (not in known NPCI/bank handle list)`
        : `Unrecognized PSP handle @${handle} (not in known NPCI/bank handle list)`,
      registryNote: isSuspiciousFakeHandle
        ? `Handle @${handle} is NOT a real NPCI/PSP bank handle and contains deceptive/scam wording.`
        : `Handle @${handle} is not in the known NPCI/PSP registry — verify inside your UPI app before sending money.`,
    };
  }

  return {
    raw: trimmed,
    localPart,
    handle,
    isValidFormat: true,
    existsInPspRegistry: true,
    isDeceptiveLocal: false,
    isCautionLocal,
    status: 'valid_known_psp_unverified_account',
    riskFlag: isCautionLocal ? 'Generic support/billing VPA wording warrants verification' : null,
    registryNote: `Handle @${handle} is a real NPCI/PSP handle. Live account existence requires a licensed PSP/NPCI API (not publicly available).`,
  };
}

/** Check real public DNS resolution (A + MX) via Google DoH to verify if a domain exists */
export async function verifyDomainExistence(rawUrl: string, hostname: string): Promise<DomainExistenceCheck> {
  const cleanHost = hostname.toLowerCase().replace(/^www\./, '');
  if (!cleanHost || /^\d{1,3}(\.\d{1,3}){3}$/.test(cleanHost)) {
    return { raw: rawUrl, hostname: cleanHost, dnsStatus: 'skipped', ipAddresses: [], hasMx: false };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const [aRes, mxRes] = await Promise.allSettled([
      fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanHost)}&type=A`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }),
      fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanHost)}&type=MX`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }),
    ]);
    clearTimeout(timer);

    let dnsStatus: DomainExistenceCheck['dnsStatus'] = 'error';
    let ipAddresses: string[] = [];
    let hasMx = false;

    if (aRes.status === 'fulfilled' && aRes.value.ok) {
      const data = (await aRes.value.json()) as { Status?: number; Answer?: Array<{ type: number; data: string }> };
      if (data.Status === 3) {
        dnsStatus = 'nxdomain';
      } else if (data.Status === 0) {
        dnsStatus = 'resolved';
        ipAddresses = (data.Answer || [])
          .filter((a) => a.type === 1 && a.data)
          .map((a) => a.data)
          .slice(0, 4);
      }
    }

    if (mxRes.status === 'fulfilled' && mxRes.value.ok) {
      const mxData = (await mxRes.value.json()) as { Answer?: Array<{ type: number }> };
      hasMx = Boolean(mxData.Answer && mxData.Answer.some((a) => a.type === 15));
    }

    return { raw: rawUrl, hostname: cleanHost, dnsStatus, ipAddresses, hasMx };
  } catch {
    return { raw: rawUrl, hostname: cleanHost, dnsStatus: 'error', ipAddresses: [], hasMx: false };
  }
}

/** Run pre-report existence & validity checks across all extracted phones, UPI IDs, and URLs */
export async function verifyEntitiesBeforeReport(
  result: AnalysisResult,
  options: { liveDns?: boolean } = {}
): Promise<PreReportVerification> {
  const trimmedInput = result.input.trim();
  const isRawPhoneInput = result.inputType === 'phone';
  const isForeignRawPhone = isRawPhoneInput && trimmedInput.startsWith('+') && !/^\+91(?:[\s-]?\d{10}\b|\b)/.test(trimmedInput);
  const phones = isForeignRawPhone
    ? [verifyPhoneExistence(trimmedInput)]
    : result.entities.phones.map((p) => verifyPhoneExistence(p));
  // If user pasted a raw invalid phone string that extractPhones skipped, still validate it
  if (phones.length === 0 && isRawPhoneInput) {
    phones.push(verifyPhoneExistence(trimmedInput));
  }

  const upiIds = result.entities.upiIds.map((u) => verifyUpiExistence(u.raw));
  // If user pasted a malformed UPI-like string containing @ that extractUpiIds skipped, validate it too
  if (upiIds.length === 0 && /^\S+@\S+$/.test(result.input.trim()) && !/^https?:\/\//i.test(result.input.trim())) {
    upiIds.push(verifyUpiExistence(result.input));
  }

  let domains: DomainExistenceCheck[];
  if (options.liveDns) {
    domains = await Promise.all(
      result.entities.urls.slice(0, 5).map((u) => verifyDomainExistence(u.raw, u.hostname))
    );
  } else {
    domains = result.entities.urls.slice(0, 5).map((u) => ({
      raw: u.raw,
      hostname: u.hostname,
      dnsStatus: 'skipped' as const,
      ipAddresses: [],
      hasMx: false,
    }));
  }

  return {
    checkedAt: Date.now(),
    phones,
    upiIds,
    domains,
    summary: {
      totalChecked: phones.length + upiIds.length + domains.length,
      validPhones: phones.filter((p) => p.canExistInIndia).length,
      invalidOrDummyPhones: phones.filter((p) => !p.canExistInIndia && p.status !== 'international_unverified').length,
      officialHelplines: phones.filter((p) => p.isOfficialHelpline).length,
      validKnownPspUpis: upiIds.filter((u) => u.isValidFormat && u.existsInPspRegistry).length,
      unknownOrInvalidUpis: upiIds.filter((u) => !u.isValidFormat || !u.existsInPspRegistry).length,
      deceptiveUpis: upiIds.filter((u) => u.isDeceptiveLocal).length,
      resolvedDomains: domains.filter((d) => d.dnsStatus === 'resolved').length,
      nonExistentDomains: domains.filter((d) => d.dnsStatus === 'nxdomain').length,
    },
  };
}
