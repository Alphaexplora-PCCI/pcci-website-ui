import { Building2, GraduationCap, HandCoins, Landmark, Users } from 'lucide-react';
import { Info } from 'lucide-react';
import type { AffiliateType, Affiliate } from '../../../shared/models/types';
import type { AffiliateFilter } from '../viewModels/useAffiliatesViewModel';
import { Reveal } from '../../../shared/components/Reveal';

const TYPE_ICON: Record<AffiliateType, typeof Landmark> = {
  Government: Landmark,
  'Industry Association': Building2,
  Academe: GraduationCap,
  Civic: Users,
  Financial: HandCoins,
};

interface AffiliateGridProps {
  results: Affiliate[];
  types: AffiliateFilter[];
  type: AffiliateFilter;
  onType: (t: AffiliateFilter) => void;
  isLoading: boolean;
  isPlaceholder: boolean;
}

/** Filter tabs + affiliate cards. */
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
          className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${
            t === type ? 'bg-navy-900 text-white' : 'border border-line bg-white text-ink hover:border-slate/40'
          }`}
        >
          {t === 'All' ? 'All affiliates' : t}
        </button>
      ))}
    </div>

    {isPlaceholder && (
      <p className="mt-6 flex items-start gap-2 rounded-xl bg-gold-50 px-4 py-3 text-sm text-ink ring-1 ring-gold-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
        Sample listings shown for layout. The chamber’s official list of affiliates will appear here.
      </p>
    )}

    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {isLoading
        ? Array.from({ length: 6 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-white ring-1 ring-line" />)
        : results.map((a, i) => {
            const Icon = TYPE_ICON[a.type];
            return (
              <Reveal key={a.id} delay={(i % 3) * 0.05}>
                <article className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-22px_rgba(11,22,64,0.4)]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal-50 text-royal-600">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-slate">{a.type}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-navy-900">{a.name}</h3>
                  <p className="mt-1.5 text-[15px] text-slate">{a.blurb}</p>
                </article>
              </Reveal>
            );
          })}
    </div>
  </div>
);
