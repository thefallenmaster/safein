export interface GovtPortal {
  id: string;
  name: string;
  agency: string;
  domain: string;
  url: string;
  purpose: string;
  bestFor: ('sms' | 'url' | 'upi' | 'phone')[];
}

export interface OfficialEntity {
  name: string;
  kind: 'Bank' | 'Government' | 'Payments' | 'Courier' | 'Utility';
  domain: string;
  helpline: string;
  smsHeaders: string[];
}

/** Free, official Indian government & regulatory portals for manual verification & reporting */
export const GOVT_PORTALS: GovtPortal[] = [
  {
    id: 'ncrp-suspect',
    name: 'NCRP Suspect DB',
    agency: 'Ministry of Home Affairs',
    domain: 'cybercrime.gov.in',
    url: 'https://cybercrime.gov.in/Webform/cyber_suspect.aspx',
    purpose: 'Search reported phones, UPI IDs & URLs',
    bestFor: ['phone', 'upi', 'url', 'sms'],
  },
  {
    id: 'chakshu',
    name: 'Chakshu',
    agency: 'Dept. of Telecom (DoT)',
    domain: 'sancharsaathi.gov.in',
    url: 'https://sancharsaathi.gov.in/sfc/',
    purpose: 'Report fraud calls, SMS & WhatsApp',
    bestFor: ['phone', 'sms', 'url'],
  },
  {
    id: 'rbi-sachet',
    name: 'RBI Sachet',
    agency: 'Reserve Bank of India',
    domain: 'sachet.rbi.org.in',
    url: 'https://sachet.rbi.org.in/',
    purpose: 'Check registered deposit entities',
    bestFor: ['sms', 'url'],
  },
  {
    id: 'sebi-check',
    name: 'SEBI Intermediaries',
    agency: 'SEBI',
    domain: 'sebi.gov.in',
    url: 'https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=13',
    purpose: 'Verify stock brokers & advisers',
    bestFor: ['sms', 'url', 'phone'],
  },
  {
    id: 'echallan',
    name: 'Parivahan e-Challan',
    agency: 'MoRTH',
    domain: 'echallan.parivahan.gov.in',
    url: 'https://echallan.parivahan.gov.in/index/accused-challan',
    purpose: 'Verify traffic fines officially',
    bestFor: ['sms', 'url'],
  },
  {
    id: 'cert-in',
    name: 'CERT-In',
    agency: 'MeitY',
    domain: 'cert-in.org.in',
    url: 'https://www.cert-in.org.in/',
    purpose: 'Cyber advisories & incident reporting',
    bestFor: ['url', 'sms'],
  },
  {
    id: 'incometax',
    name: 'Income Tax Portal',
    agency: 'CBDT',
    domain: 'incometax.gov.in',
    url: 'https://www.incometax.gov.in/iec/foportal/',
    purpose: 'Check ITR refunds & tax notices',
    bestFor: ['sms', 'url'],
  },
  {
    id: 'tafcop',
    name: 'TAFCOP SIM Check',
    agency: 'Dept. of Telecom (DoT)',
    domain: 'sancharsaathi.gov.in',
    url: 'https://tafcop.sancharsaathi.gov.in/',
    purpose: 'Audit SIMs registered to your ID',
    bestFor: ['phone', 'sms'],
  },
];

/** Curated offline-verified directory of official Indian domains, toll-free helplines, and TRAI SMS sender IDs */
export const OFFICIAL_DIRECTORY: OfficialEntity[] = [
  {
    name: 'State Bank of India',
    kind: 'Bank',
    domain: 'sbi.co.in',
    helpline: '1800 1234 / 1800 2100',
    smsHeaders: ['SBIBNK', 'SBIINB', 'SBIUPI', 'SBICRD', 'ATMSBI'],
  },
  {
    name: 'HDFC Bank',
    kind: 'Bank',
    domain: 'hdfcbank.com',
    helpline: '1800 1600 / 1800 2600',
    smsHeaders: ['HDFCBK', 'HDFCCC', 'HDFCBN'],
  },
  {
    name: 'ICICI Bank',
    kind: 'Bank',
    domain: 'icicibank.com',
    helpline: '1800 1080',
    smsHeaders: ['ICICIB', 'ICICIS', 'ICICIP'],
  },
  {
    name: 'Axis Bank',
    kind: 'Bank',
    domain: 'axisbank.com',
    helpline: '1800 419 5959',
    smsHeaders: ['AXISBK', 'AXISCC', 'AXISBN'],
  },
  {
    name: 'Kotak Mahindra Bank',
    kind: 'Bank',
    domain: 'kotak.com',
    helpline: '1860 266 2666',
    smsHeaders: ['KOTAKB', 'KMBLBK'],
  },
  {
    name: 'Punjab National Bank',
    kind: 'Bank',
    domain: 'pnbindia.in',
    helpline: '1800 1800 / 1800 2021',
    smsHeaders: ['PNBSMS', 'PNBOTP'],
  },
  {
    name: 'Bank of Baroda',
    kind: 'Bank',
    domain: 'bankofbaroda.in',
    helpline: '1800 5700',
    smsHeaders: ['BOBTXN', 'BOBOTP', 'BARODA'],
  },
  {
    name: 'Canara Bank',
    kind: 'Bank',
    domain: 'canarabank.com',
    helpline: '1800 1030',
    smsHeaders: ['CANBNK', 'CANARA'],
  },
  {
    name: 'IDFC FIRST Bank',
    kind: 'Bank',
    domain: 'idfcfirstbank.com',
    helpline: '1800 10 888',
    smsHeaders: ['IDFCFB', 'IDFCBK'],
  },
  {
    name: 'IndusInd Bank',
    kind: 'Bank',
    domain: 'indusind.com',
    helpline: '1860 267 7777',
    smsHeaders: ['INDUSB', 'INDIND'],
  },
  {
    name: 'NPCI / BHIM',
    kind: 'Payments',
    domain: 'npci.org.in',
    helpline: '1800 120 1740',
    smsHeaders: ['NPCIUP', 'BHIMUP'],
  },
  {
    name: 'PhonePe',
    kind: 'Payments',
    domain: 'phonepe.com',
    helpline: '080 6872 7374',
    smsHeaders: ['PHONPE', 'PHNPAY'],
  },
  {
    name: 'Paytm',
    kind: 'Payments',
    domain: 'paytm.com',
    helpline: '0120 4456 456',
    smsHeaders: ['PAYTMB', 'PAYTMS', 'PYTMUP'],
  },
  {
    name: 'UIDAI (Aadhaar)',
    kind: 'Government',
    domain: 'uidai.gov.in',
    helpline: '1947',
    smsHeaders: ['AADHAR', 'UIDAI'],
  },
  {
    name: 'Income Tax Dept.',
    kind: 'Government',
    domain: 'incometax.gov.in',
    helpline: '1800 103 0025',
    smsHeaders: ['ITDCPC', 'ITDEFL'],
  },
  {
    name: 'EPFO',
    kind: 'Government',
    domain: 'epfindia.gov.in',
    helpline: '1800 118 005',
    smsHeaders: ['EPFOHO'],
  },
  {
    name: 'IRCTC',
    kind: 'Government',
    domain: 'irctc.co.in',
    helpline: '14646',
    smsHeaders: ['IRCTCi', 'IRCTCR'],
  },
  {
    name: 'India Post',
    kind: 'Courier',
    domain: 'indiapost.gov.in',
    helpline: '1800 266 6868',
    smsHeaders: ['INDPST', 'INPOST'],
  },
  {
    name: 'Cyber Crime Helpline',
    kind: 'Government',
    domain: 'cybercrime.gov.in',
    helpline: '1930',
    smsHeaders: ['I4CMHA', 'CYBCRM'],
  },
  {
    name: 'Tata Power',
    kind: 'Utility',
    domain: 'tatapower.com',
    helpline: '1800 209 5161',
    smsHeaders: ['TATAPW', 'TPODL'],
  },
  {
    name: 'BESCOM',
    kind: 'Utility',
    domain: 'bescom.co.in',
    helpline: '1912',
    smsHeaders: ['BESCOM'],
  },
  {
    name: 'MSEDCL (Mahavitaran)',
    kind: 'Utility',
    domain: 'mahadiscom.in',
    helpline: '1912 / 1800 233 3435',
    smsHeaders: ['MSEDCL', 'MAHAVI'],
  },
];
