import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ChevronDown, Info, MapPin } from 'lucide-react';
import type { Member } from '../../../shared/models/types';
import { initials } from '../../../shared/utils/format';
import { CTAButton } from '../../../shared/components/CTAButton';

interface MemberIndexProps {
  results: Member[];
  isLoading: boolean;
  isPlaceholder: boolean;
  onClear: () => void;
}

/** Directory listing: a table on desktop, stacked rows on mobile. Click a row for details. */
export const MemberIndex = ({ results, isLoading, isPlaceholder, onClear }: MemberIndexProps) => {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div>
      {isPlaceholder && (
        <p className="mb-5 flex items-start gap-2 rounded-xl bg-gold-50 px-4 py-3 text-sm text-ink ring-1 ring-gold-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
          These are sample listings to show the layout. The chamber’s official member directory will appear here.
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="hidden grid-cols-12 gap-4 border-b border-line bg-surface px-6 py-3 text-xs font-semibold tracking-wide text-slate uppercase md:grid">
          <span className="col-span-5">Business</span>
          <span className="col-span-3">Category</span>
          <span className="col-span-2">Barangay</span>
          <span className="col-span-2 text-right">Member since</span>
        </div>

        {isLoading ? (
          <ul aria-busy>
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="flex animate-pulse items-center gap-4 border-b border-line px-6 py-5 last:border-0">
                <span className="h-10 w-10 rounded-lg bg-surface" />
                <span className="h-4 flex-1 rounded bg-surface" style={{ maxWidth: `${40 + ((i * 11) % 30)}%` }} />
              </li>
            ))}
          </ul>
        ) : results.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-lg font-bold text-navy-900">No businesses match your search</p>
            <p className="mt-1 text-slate">Try a different name or category.</p>
            <button type="button" onClick={onClear} className="link-arrow mt-4">
              Clear filters
            </button>
          </div>
        ) : (
          <ul>
            {results.map((m) => {
              const open = expanded === m.id;
              return (
                <li key={m.id} className="border-b border-line last:border-0">
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : m.id)}
                    aria-expanded={open}
                    className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-surface md:grid-cols-12 md:px-6"
                  >
                    <span className="flex items-center gap-4 md:col-span-5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-navy-900 text-sm font-bold text-gold-400">{initials(m.businessName)}</span>
                      <span className="hidden font-semibold text-navy-900 md:block">{m.businessName}</span>
                    </span>
                    <span className="min-w-0 md:hidden">
                      <span className="block truncate font-semibold text-navy-900">{m.businessName}</span>
                      <span className="block truncate text-sm text-slate">
                        {m.category} · {m.barangay}
                      </span>
                    </span>
                    <span className="hidden text-sm text-ink md:col-span-3 md:block">{m.category}</span>
                    <span className="hidden items-center gap-1.5 text-sm text-slate md:col-span-2 md:flex">
                      <MapPin className="h-3.5 w-3.5" />
                      {m.barangay}
                    </span>
                    <span className="flex items-center justify-end gap-3 text-sm text-slate md:col-span-2">
                      <span className="hidden md:inline">{m.memberSince}</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                        <div className="grid gap-4 bg-surface px-5 py-5 text-sm md:grid-cols-12 md:px-6">
                          <p className="text-ink md:col-span-6 md:col-start-1 md:pl-14">{m.blurb}</p>
                          <dl className="grid grid-cols-2 gap-3 md:col-span-6">
                            <div>
                              <dt className="text-xs text-slate">Barangay</dt>
                              <dd className="font-medium text-ink">{m.barangay}</dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate">Member since</dt>
                              <dd className="font-medium text-ink">{m.memberSince}</dd>
                            </div>
                          </dl>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-navy-900 p-7 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xl font-bold">Is your business not listed yet?</p>
          <p className="mt-1 text-white/70">Members are added to the directory once registration is complete.</p>
        </div>
        <CTAButton to="/join" tone="gold">
          Become a member
        </CTAButton>
      </div>
    </div>
  );
};
