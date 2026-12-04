import type { Affiliate } from '../../../shared/models/types';
import type { AffiliateFilter } from '../viewModels/useAffiliatesViewModel';
import { LedgerItem, LedgerList } from '../../../shared/components/Ledger';
import { Notice } from '../../../shared/components/Notice';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';

interface AffiliateGridProps {
  results: Affiliate[];
  types: AffiliateFilter[];
  type: AffiliateFilter;
  onType: (t: AffiliateFilter) => void;
  isLoading: boolean;
  isPlaceholder: boolean;
}

/** Filter tabs + partners as a ledger: type, partnership role and what members get. */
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

    {isLoading ? (
      <div className="mt-8 space-y-3">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/60" />)}</div>
    ) : (
      <LedgerList className="mt-8">
        {results.map((a, i) => (
          <LedgerItem
            key={a.id}
            index={i + 1}
            delay={Math.min(i, 4) * 0.04}
            title={
              <>
                {a.name}
                {a.isPlaceholder && <PlaceholderBadge className="ml-2 align-middle text-slate" />}
              </>
            }
          >
            <p className="text-sm font-semibold text-cobalt">{a.type}</p>
            <p className="mt-2 text-ink">{a.partnershipRole}</p>
            <p className="mt-2">
              <span className="font-semibold text-night">What members get:</span> {a.memberBenefits.join(' · ')}
            </p>
          </LedgerItem>
        ))}
      </LedgerList>
    )}
  </div>
);
