import { useMemo, useState } from 'react';
import { Copy, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { GOVT_PORTALS, OFFICIAL_DIRECTORY, OfficialEntity } from '../data/officialDirectory';

interface OfficialDirectoryProps {
  onNotify: (msg: string) => void;
}

const KINDS: Array<'All' | OfficialEntity['kind']> = [
  'All',
  'Bank',
  'Government',
  'Payments',
  'Utility',
  'Courier',
];

export function OfficialDirectory({ onNotify }: OfficialDirectoryProps) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'All' | OfficialEntity['kind']>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICIAL_DIRECTORY.filter((item) => {
      if (kind !== 'All' && item.kind !== kind) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.helpline.toLowerCase().includes(q) ||
        item.smsHeaders.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [query, kind]);

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} copied.`);
    } catch {
      onNotify('Copy failed.');
    }
  };

  return (
    <section className="space-y-8 animate-reveal">
      {/* Free Official Government Portals */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-950 dark:text-slate-50 font-display">
              Official Government Portals
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Free public Indian portals for suspect lookup and fraud reporting.
            </p>
          </div>
          <span className="font-mono text-xs text-blue-700 dark:text-blue-400 font-semibold">
            Helpline: 1930
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {GOVT_PORTALS.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-blue-500/50 transition-colors flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {portal.name}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 mt-0.5" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                  {portal.purpose}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400 truncate">{portal.agency}</span>
                <span className="font-mono text-blue-700 dark:text-blue-400 shrink-0">
                  {portal.domain}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Verified Indian SMS Sender Headers & Helplines */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Verified Sender IDs &amp; Helplines
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end min-w-[240px]">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bank, SMS ID, 1800…"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto max-w-full no-scrollbar">
              {KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    kind === k
                      ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4">Organization</th>
                <th className="py-2.5 px-4">Official Domain</th>
                <th className="py-2.5 px-4">TRAI SMS Headers</th>
                <th className="py-2.5 px-4 whitespace-nowrap text-right">Official Helpline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filtered.map((item) => (
                <tr
                  key={item.name}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{item.name}</div>
                    <div className="text-[11px] text-slate-400">{item.kind}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-blue-700 dark:text-blue-400 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => copyText(item.domain, item.domain)}
                      className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                    >
                      <span>{item.domain}</span>
                      <Copy className="w-3 h-3 opacity-40" />
                    </button>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {item.smsHeaders.join(' · ')}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.helpline}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-xs text-slate-500">
                    No matching organization found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
