import { Copy, IndianRupee, Link2, Phone, ShieldCheck, ShieldX, Wallet } from 'lucide-react';
import { ExtractedEntities } from '../engine/analyser';

interface EntityCardsProps {
  entities: ExtractedEntities;
  onCopy: (text: string, label: string) => void;
}

export function EntityCards({ entities, onCopy }: EntityCardsProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-900 dark:text-slate-100">Extracted &amp; Defanged</span>
        <span className="text-[11px] text-slate-400">Non-clickable for safety</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {entities.urls.length > 0 && (
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2 md:col-span-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Link2 className="w-3.5 h-3.5" />
              <span>URLs ({entities.urls.length})</span>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {entities.urls.map((u, idx) => (
                <div key={`${u.raw}-${idx}`} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
                      {u.defanged}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] mt-0.5">
                      {u.isTrusted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                          <ShieldCheck className="w-3 h-3" /> Official domain
                        </span>
                      ) : u.riskNotes.length > 0 ? (
                        <span className="inline-flex items-start gap-1 text-red-600 dark:text-red-400 font-medium leading-snug">
                          <ShieldX className="w-3 h-3 shrink-0 mt-0.5" /> <span>{u.riskNotes.join(' · ')}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">Unverified domain</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCopy(u.defanged, 'URL')}
                    className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {entities.upiIds.length > 0 && (
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Wallet className="w-3.5 h-3.5" />
              <span>UPI ({entities.upiIds.length})</span>
            </div>
            {entities.upiIds.map((upi, idx) => (
              <div key={`${upi.raw}-${idx}`} className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-900 dark:text-slate-100 truncate">
                  {upi.defanged}
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(upi.defanged, 'UPI ID')}
                  className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {entities.phones.length > 0 && (
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Phone className="w-3.5 h-3.5" />
              <span>Phones ({entities.phones.length})</span>
            </div>
            {entities.phones.map((phone) => (
              <div key={phone} className="flex items-center justify-between gap-2">
                <span className="font-mono tabular-nums text-xs text-slate-900 dark:text-slate-100">
                  {phone}
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(phone, 'Phone')}
                  className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {entities.amounts.length > 0 && (
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <IndianRupee className="w-3.5 h-3.5" />
              <span>Amounts</span>
            </div>
            <div className="font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100 flex flex-wrap gap-x-3 gap-y-1">
              {entities.amounts.map((a, i) => (
                <span key={`${a}-${i}`}>{a}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
