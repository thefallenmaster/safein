import { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Globe,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { GOVT_PORTALS, GovtPortal } from '../data/officialDirectory';
import { AnalysisResult } from '../engine/analyser';
import { checkDomainLive, LiveDomainReport } from '../engine/liveLookup';

interface LiveVerifyPanelProps {
  result: AnalysisResult;
  onNotify: (msg: string) => void;
}

function formatAge(days: number): string {
  if (days >= 365) {
    const yrs = Math.floor(days / 365);
    return `${yrs}y ${Math.floor((days % 365) / 30)}m`;
  }
  return `${days} days`;
}

export function LiveVerifyPanel({ result, onNotify }: LiveVerifyPanelProps) {
  const [reports, setReports] = useState<Record<string, LiveDomainReport>>({});
  const [loadingHost, setLoadingHost] = useState<string | null>(null);

  // Deduplicate non-IP domains from extracted URLs to prevent duplicate React keys & lookups
  const checkableDomains = Array.from(
    new Map(
      result.entities.urls
        .filter((u) => !u.isIpAddress && u.hostname)
        .map((u) => [u.hostname, u])
    ).values()
  );

  // Choose most relevant official govt portals for this input type
  const relevantPortals = GOVT_PORTALS.filter((p) => p.bestFor.includes(result.inputType)).slice(0, 4);

  const primaryQuery =
    result.entities.phones[0] ||
    result.entities.upiIds[0]?.raw ||
    result.entities.urls[0]?.raw ||
    '';

  const handleCheckDomain = async (hostname: string) => {
    setLoadingHost(hostname);
    try {
      const report = await checkDomainLive(hostname);
      setReports((prev) => ({ ...prev, [hostname]: report }));
      onNotify(`Live DNS & RDAP check complete for ${hostname}.`);
    } catch {
      onNotify('Live lookup timed out. Check connection and try again.');
    } finally {
      setLoadingHost(null);
    }
  };

  const handleOpenPortal = async (portal: GovtPortal) => {
    if (primaryQuery) {
      try {
        await navigator.clipboard.writeText(primaryQuery);
        onNotify(`Copied "${primaryQuery.slice(0, 32)}" — paste inside ${portal.name}.`);
      } catch {
        // clipboard optional
      }
    }
    window.open(portal.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      {/* Live Public DNS & Domain Age (Real Query) */}
      {checkableDomains.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Live Domain Lookup</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Queries dns.google &amp; rdap.org only when clicked
            </span>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-950/40">
            {checkableDomains.map((u) => {
              const report = reports[u.hostname];
              const isBusy = loadingHost === u.hostname;

              return (
                <div key={u.hostname} className="p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-slate-900 dark:text-slate-100 truncate">
                      {u.hostname}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCheckDomain(u.hostname)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200/80 dark:border-blue-800/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Search className="w-3.5 h-3.5" />
                      )}
                      <span>{report ? 'Re-check' : 'Check Live'}</span>
                    </button>
                  </div>

                  {report && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 text-xs animate-fade">
                      <div>
                        <div className="text-[11px] text-slate-500">DNS Status</div>
                        <div
                          className={`font-mono font-semibold mt-0.5 ${
                            report.dnsStatus === 'resolved'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {report.dnsStatus === 'resolved'
                            ? 'Active'
                            : report.dnsStatus === 'nxdomain'
                            ? 'Not Found'
                            : 'Timeout'}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] text-slate-500">Domain Age</div>
                        <div
                          className={`font-mono font-semibold tabular-nums mt-0.5 ${
                            report.domainAgeDays !== null && report.domainAgeDays < 90
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {report.domainAgeDays !== null ? formatAge(report.domainAgeDays) : 'Hidden'}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] text-slate-500">Mail (MX)</div>
                        <div className="font-mono font-medium mt-0.5 text-slate-800 dark:text-slate-200">
                          {report.hasMx ? 'Configured' : 'None'}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500">Registrar</div>
                        <div className="font-mono font-medium mt-0.5 text-slate-800 dark:text-slate-200 truncate">
                          {report.registrar || '—'}
                        </div>
                      </div>

                      {report.ipAddresses.length > 0 && (
                        <div className="col-span-2 sm:col-span-4 text-[11px] text-slate-500 font-mono break-all leading-relaxed">
                          IP: {report.ipAddresses.join(', ')}
                          {report.createdAt && ` · Created ${report.createdAt.slice(0, 10)}`}
                        </div>
                      )}

                      {report.riskFlags.length > 0 && (
                        <div className="col-span-2 sm:col-span-4 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>{report.riskFlags.join(' · ')}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Official Indian Government Databases */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Official Govt Verification</span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {primaryQuery ? 'Copies item automatically on open' : 'Free official portals'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {relevantPortals.map((portal) => (
            <button
              key={portal.id}
              type="button"
              onClick={() => handleOpenPortal(portal)}
              className="group text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-blue-500/60 dark:hover:border-blue-500/50 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {portal.name}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 transition-colors" />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {portal.purpose}
              </div>
              <div className="font-mono text-[10px] text-blue-700 dark:text-blue-400 truncate">
                {portal.domain}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
