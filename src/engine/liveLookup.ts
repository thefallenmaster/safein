export interface LiveDomainReport {
  domain: string;
  checkedAt: number;
  dnsStatus: 'resolved' | 'nxdomain' | 'error';
  ipAddresses: string[];
  hasMx: boolean;
  registrar: string | null;
  createdAt: string | null;
  domainAgeDays: number | null;
  rdapStatus: 'ok' | 'unavailable';
  riskFlags: string[];
}

interface DnsAnswer {
  type: number;
  data: string;
}

interface DnsResponse {
  Status: number;
  Answer?: DnsAnswer[];
}

interface RdapEvent {
  eventAction?: string;
  eventDate?: string;
}

interface RdapEntity {
  roles?: string[];
  vcardArray?: [string, Array<[string, Record<string, unknown>, string, string]>];
}

interface RdapResponse {
  events?: RdapEvent[];
  entities?: RdapEntity[];
}

const REPORT_CACHE = new Map<string, LiveDomainReport>();

function extractRootDomain(hostname: string): string {
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  const parts = clean.split('.').filter(Boolean);
  if (parts.length <= 2) return clean;
  const lastTwo = parts.slice(-2).join('.');
  if (['co.in', 'gov.in', 'org.in', 'net.in', 'ac.in', 'nic.in'].includes(lastTwo)) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

async function fetchWithTimeout(url: string, timeoutMs = 4200): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Live public verification using CORS-friendly, zero-key open infrastructure:
 * 1. Google DNS-over-HTTPS (dns.google) — checks live A & MX resolution
 * 2. ICANN RDAP (rdap.org) — checks real domain registration age & registrar
 */
export async function checkDomainLive(hostname: string): Promise<LiveDomainReport> {
  const cleanHost = hostname.toLowerCase().replace(/^www\./, '');
  const cached = REPORT_CACHE.get(cleanHost);
  if (cached && Date.now() - cached.checkedAt < 5 * 60 * 1000) {
    return cached;
  }

  const rootDomain = extractRootDomain(cleanHost);
  const riskFlags: string[] = [];

  let dnsStatus: LiveDomainReport['dnsStatus'] = 'error';
  let ipAddresses: string[] = [];
  let hasMx = false;

  // 1. Parallel DNS A + MX + RDAP queries
  const [aRes, mxRes, rdapRes] = await Promise.allSettled([
    fetchWithTimeout(`https://dns.google/resolve?name=${encodeURIComponent(cleanHost)}&type=A`),
    fetchWithTimeout(`https://dns.google/resolve?name=${encodeURIComponent(rootDomain)}&type=MX`),
    fetchWithTimeout(`https://rdap.org/domain/${encodeURIComponent(rootDomain)}`, 5000),
  ]);

  if (aRes.status === 'fulfilled' && aRes.value.ok) {
    try {
      const data: DnsResponse = await aRes.value.json();
      if (data.Status === 3) {
        dnsStatus = 'nxdomain';
        riskFlags.push('Domain does not resolve in public DNS');
      } else if (data.Status === 0) {
        dnsStatus = 'resolved';
        ipAddresses = (data.Answer || [])
          .filter((a) => a.type === 1 && a.data)
          .map((a) => a.data)
          .slice(0, 4);
        if (ipAddresses.length === 0) {
          riskFlags.push('No active IPv4 host record');
        }
      }
    } catch {
      dnsStatus = 'error';
    }
  }

  if (mxRes.status === 'fulfilled' && mxRes.value.ok) {
    try {
      const mxData: DnsResponse = await mxRes.value.json();
      hasMx = Boolean(mxData.Answer && mxData.Answer.some((a) => a.type === 15));
      if (!hasMx && dnsStatus === 'resolved') {
        riskFlags.push('No email (MX) records configured');
      }
    } catch {
      // ignore MX failure
    }
  }

  let registrar: string | null = null;
  let createdAt: string | null = null;
  let domainAgeDays: number | null = null;
  let rdapStatus: LiveDomainReport['rdapStatus'] = 'unavailable';

  if (rdapRes.status === 'fulfilled' && rdapRes.value.ok) {
    try {
      const rdap: RdapResponse = await rdapRes.value.json();
      rdapStatus = 'ok';
      const regEvent = rdap.events?.find((e) => e.eventAction === 'registration');
      if (regEvent?.eventDate) {
        createdAt = regEvent.eventDate;
        const createdMs = Date.parse(regEvent.eventDate);
        if (!Number.isNaN(createdMs)) {
          domainAgeDays = Math.max(0, Math.floor((Date.now() - createdMs) / 86_400_000));
          if (domainAgeDays < 30) {
            riskFlags.push(`Newly registered domain (${domainAgeDays}d old)`);
          } else if (domainAgeDays < 90) {
            riskFlags.push(`Young domain (${domainAgeDays}d old)`);
          }
        }
      }
      const registrarEntity = rdap.entities?.find((e) => e.roles?.includes('registrar'));
      const fnField = registrarEntity?.vcardArray?.[1]?.find((f) => f[0] === 'fn');
      if (fnField && typeof fnField[3] === 'string') {
        registrar = fnField[3];
      }
    } catch {
      rdapStatus = 'unavailable';
    }
  }

  const report: LiveDomainReport = {
    domain: cleanHost,
    checkedAt: Date.now(),
    dnsStatus,
    ipAddresses,
    hasMx,
    registrar,
    createdAt,
    domainAgeDays,
    rdapStatus,
    riskFlags,
  };

  REPORT_CACHE.set(cleanHost, report);
  return report;
}
