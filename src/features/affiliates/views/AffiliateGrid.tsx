import type { Affiliate } from '../../../shared/models/types';
import type { AffiliateFilter } from '../viewModels/useAffiliatesViewModel';
import { LedgerItem, LedgerList } from '../../../shared/components/Ledger';
import { Notice } from '../../../shared/components/Notice';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { LedgerSkeleton } from '../../../shared/components/Skeleton';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import type { InfiniteList } from '../../../shared/hooks/useInfiniteList';

interface AffiliateGridProps {
  results: Affiliate[];
  types: AffiliateFilter[];
  type: AffiliateFilter;
  onType: (t: AffiliateFilter) => void;
  isLoading: boolean;
  isPlaceholder: boolean;
  list: InfiniteList<Affiliate>;
}

/** Filter tabs + partners as a ledger: type, partnership role and what members get. */
export const AffiliateGrid = ({ results, types, type, onType, isLoading, isPlaceholder, list }: AffiliateGridProps) => (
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

    {isPlaceholder && <Notice tone="sample" className="mt-6">Some listings are samples (marked). Partnership details will be confirmed by the Secretariat.</Notice>}

    {isLoading ? (
      <LedgerSkeleton count={4} label="Loading partners" className="mt-8" />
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
            {a.memberBenefits.length > 0 && (
              <p className="mt-2">
                <span className="font-semibold text-night">What members get:</span> {a.memberBenefits.join(' · ')}
              </p>
            )}
            {(a.contactNumber || a.email || a.website) && (
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {a.contactNumber && (
                  <a href={`tel:${a.contactNumber}`} className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                    {a.contactNumber}
                  </a>
                )}
                {a.email && (
                  <a href={`mailto:${a.email}`} className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                    {a.email}
                  </a>
                )}
                {a.website && (
                  <a href={a.website} target="_blank" rel="noreferrer" className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                    Website
                  </a>
                )}
              </p>
            )}
          </LedgerItem>
        ))}
      </LedgerList>
    )}
    {!isLoading && results.length === 0 && !list.error && <p className="mt-8 text-sm text-slate">No partners of this type yet.</p>}
    {list.error && !results.length && <p className="mt-8 text-sm text-slate">{list.error}</p>}
    <LoadMoreSentinel list={list} />
  </div>
);
