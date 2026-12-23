interface GovtTrustStripProps {
  onOpenPortal: (url: string, name: string) => void;
}

/**
 * Monochrome Indian government database logo strip matching the exact
 * visual rhythm of the reference "Featured in" bar, replacing media
 * companies with real clickable Indian cyber-verification portals.
 */
export function GovtTrustStrip({ onOpenPortal }: GovtTrustStripProps) {
  return (
    <section
      aria-label="Official Indian government databases"
      className="w-full bg-[#EAF0FB] dark:bg-[#0B1633] border-y border-blue-100/80 dark:border-blue-900/40"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-5 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-y-4 sm:gap-x-10">
        <span className="text-xs font-medium text-[#56698A] dark:text-slate-400 whitespace-nowrap">
          Verified via
        </span>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-items-center justify-center gap-x-6 sm:gap-x-10 gap-y-4 w-full sm:w-auto max-w-sm sm:max-w-none">
        {/* NCRP 1930 — Ministry of Home Affairs */}
        <button
          type="button"
          onClick={() =>
            onOpenPortal('https://cybercrime.gov.in/Webform/cyber_suspect.aspx', 'NCRP 1930')
          }
          title="Open National Cyber Crime Reporting Portal (cybercrime.gov.in)"
          className="inline-flex items-center gap-1.5 text-[#495B7A] dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
        >
          <svg viewBox="0 0 20 20" className="w-4.5 h-4.5 fill-current opacity-85" aria-hidden="true">
            <path d="M10 1.8l6.8 2.8v5c0 4.4-2.9 7.5-6.8 8.7-3.9-1.2-6.8-4.3-6.8-8.7v-5L10 1.8zm0 2.3L5.2 6v3.6c0 3.1 1.9 5.5 4.8 6.6 2.9-1.1 4.8-3.5 4.8-6.6V6L10 4.1z" />
            <circle cx="10" cy="9.5" r="2.1" />
          </svg>
          <span className="font-display font-bold text-[17px] tracking-tight">NCRP</span>
          <span className="font-mono text-[11px] font-semibold opacity-75">1930</span>
        </button>

        {/* Sanchar Saathi / Chakshu — DoT */}
        <button
          type="button"
          onClick={() =>
            onOpenPortal('https://sancharsaathi.gov.in/sfc/', 'Sanchar Saathi')
          }
          title="Open DoT Sanchar Saathi Chakshu (sancharsaathi.gov.in)"
          className="inline-flex items-center gap-1.5 text-[#495B7A] dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
        >
          <svg viewBox="0 0 24 16" className="w-5 h-3.5 fill-current opacity-85" aria-hidden="true">
            <path d="M12 3a9 9 0 0 1 9 9h-2.5a6.5 6.5 0 0 0-13 0H3a9 9 0 0 1 9-9zm0 4a5 5 0 0 1 5 5h-2.5a2.5 2.5 0 0 0-5 0H7a5 5 0 0 1 5-5z" />
          </svg>
          <span className="font-sans font-extrabold text-[14px] sm:text-[15px] tracking-wide uppercase">
            Sanchar Saathi
          </span>
        </button>

        {/* RBI Sachet */}
        <button
          type="button"
          onClick={() => onOpenPortal('https://sachet.rbi.org.in/', 'RBI Sachet')}
          title="Open RBI Sachet Portal (sachet.rbi.org.in)"
          className="inline-flex items-center gap-1.5 text-[#495B7A] dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
        >
          <svg viewBox="0 0 20 20" className="w-4.5 h-4.5 fill-current opacity-85" aria-hidden="true">
            <path d="M10 2l8 4v2H2V6l8-4zm-6 7h2.5v6H4V9zm4.75 0h2.5v6h-2.5V9zm4.75 0H16v6h-2.5V9zM2 16.5h16V18H2v-1.5z" />
          </svg>
          <span className="font-serif font-bold italic text-[17px] tracking-tight">
            RBI Sachet
          </span>
        </button>

        {/* CERT-In — Boxed crisp monochrome mark */}
        <button
          type="button"
          onClick={() => onOpenPortal('https://www.cert-in.org.in/', 'CERT-In')}
          title="Open Indian Computer Emergency Response Team (cert-in.org.in)"
          className="inline-flex items-center border border-[#495B7A]/60 dark:border-slate-500 hover:border-[#1D4ED8] dark:hover:border-blue-400 text-[#495B7A] dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap overflow-hidden"
        >
          <span className="px-1.5 py-0.5 font-mono text-[12px] font-bold tracking-wider border-r border-current/40">
            C
          </span>
          <span className="px-1.5 py-0.5 font-mono text-[12px] font-bold tracking-wider border-r border-current/40">
            E
          </span>
          <span className="px-1.5 py-0.5 font-mono text-[12px] font-bold tracking-wider border-r border-current/40">
            R
          </span>
          <span className="px-1.5 py-0.5 font-mono text-[12px] font-bold tracking-wider border-r border-current/40">
            T
          </span>
          <span className="px-1.5 py-0.5 font-mono text-[12px] font-bold tracking-wider">
            IN
          </span>
        </button>

        {/* SEBI */}
        <button
          type="button"
          onClick={() =>
            onOpenPortal(
              'https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=13',
              'SEBI'
            )
          }
          title="Open SEBI Intermediary Directory (sebi.gov.in)"
          className="font-display font-black text-[17px] tracking-widest uppercase text-[#495B7A] dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
        >
          SEBI
        </button>

        {/* Parivahan e-Challan */}
        <button
          type="button"
          onClick={() =>
            onOpenPortal('https://echallan.parivahan.gov.in/index/accused-challan', 'Parivahan')
          }
          title="Open Parivahan e-Challan (echallan.parivahan.gov.in)"
          className="font-sans font-extrabold italic text-[15px] tracking-tight uppercase text-[#495B7A] dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
        >
          Parivahan
        </button>
        </div>
      </div>
    </section>
  );
}
