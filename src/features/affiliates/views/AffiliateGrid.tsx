import { Building2, Check, GraduationCap, HandCoins, Landmark, ShieldCheck, Users } from 'lucide-react';
import type { AffiliateType, Affiliate } from '../../../shared/models/types';
import type { AffiliateFilter } from '../viewModels/useAffiliatesViewModel';
import { Reveal } from '../../../shared/components/Reveal';
import { Notice } from '../../../shared/components/Notice';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';

const TYPE_ICON: Record<AffiliateType, typeof Landmark> = {
  'Local Government': Landmark,
  'Government Agency': ShieldCheck,
  'Financial Institution': HandCoins,
  Academe: GraduationCap,
  'Industry Association': Building2,
  Civic: Users,
};

interface AffiliateGridProps {
  results: Affiliate[];
  types: AffiliateFilter[];
  type: AffiliateFilter;
  onType: (t: AffiliateFilter) => void;
  isLoading: boolean;
  isPlaceholder: boolean;
}

/** Filter tabs + affiliate cards with partnership role and member benefits. */
export const AffiliateGrid = ({ results, types, type, onType, isLoading, isPlaceholder }: AffiliateGridProps) => (
  <div>
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by type">
      {types.map((t) => (
        <button
          key={t}
          type="button"
          role="tab"
          aria-selected={t === type}
          onClick={() => onType(t)}
          className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${t === type ? 'bg-navy-900 text-white' : 'border border-line bg-white text-ink hover:border-slate/40'}`}
        >
          {t === 'All' ? 'All partners' : t}
        </button>
      ))}
    </div>

    {isPlaceholder && <Notice tone="sample" className="mt-6">Some listings are samples (marked) — partnership details will be confirmed by the Secretariat.</Notice>}

    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {isLoading
        ? Array.from({ length: 4 }, (_, i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-white ring-1 ring-line" />)
        : results.map((a, i) => {
            const Icon = TYPE_ICON[a.type];
            return (
              <Reveal key={a.id} delay={(i % 2) * 0.05}>
                <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-6">
                  <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-royal-50 text-royal-600">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-slate">{a.type}</span>
                        {a.isPlaceholder && <PlaceholderBadge className="text-slate" />}
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold leading-snug text-navy-900">{a.name}</h3>
                    </div>
                  </div>
                  <div className="mt-5">
                    <p className="text-xs font-semibold tracking-wide text-slate uppercase">Partnership role</p>
                    <p className="mt-1 text-[15px] text-ink">{a.partnershipRole}</p>
                  </div>
                  <div className="mt-5 border-t border-line pt-4">
                    <p className="text-xs font-semibold tracking-wide text-slate uppercase">What members get</p>
                    <ul className="mt-2 space-y-1.5">
                      {a.memberBenefits.map((b) => (
                        <li key={b} className="flex gap-2 text-[15px] text-ink">
                          <Check className="mt-1 h-4 w-4 shrink-0 text-green-700" /> {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            );
          })}
    </div>
  </div>
);
