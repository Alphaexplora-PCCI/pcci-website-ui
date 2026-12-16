import { RotateCw } from 'lucide-react';
import type { Affiliate } from '../../../shared/models/types';
import type { AffiliateFilter } from '../viewModels/useAffiliatesViewModel';
import { Notice } from '../../../shared/components/Notice';
import { RegisterRule } from '../../../shared/components/RegisterRule';
import { RuleTabs } from '../../../shared/components/RuleTabs';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import type { InfiniteList } from '../../../shared/hooks/useInfiniteList';
import { PartnerWall, PartnerWallSkeleton } from './PartnerCard';

interface AffiliateGridProps {
  results: Affiliate[];
  types: AffiliateFilter[];
  type: AffiliateFilter;
  onType: (t: AffiliateFilter) => void;
  isLoading: boolean;
  isPlaceholder: boolean;
  list: InfiniteList<Affiliate>;
}

/** Partner types as tabs, then the partners as a wall of business cards. */
export const AffiliateGrid = ({ results, types, type, onType, isLoading, isPlaceholder, list }: AffiliateGridProps) => (
  <div>
    <RuleTabs label="Partner type" options={types.map((t) => ({ value: t, label: t === 'All' ? 'All partners' : t }))} value={type} onChange={onType} />

    {isPlaceholder && (
      <Notice tone="sample" className="mt-6">
        Some listings are samples (marked). Partnership details will be confirmed by the Secretariat.
      </Notice>
    )}

    <RegisterRule className="mt-6" />
    <p className="mt-3 mb-6 flex items-center gap-2 text-[13px] text-slate">
      <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden /> Hover over a card (or tap Details) to see the back: what members get and how to reach the partner.
    </p>
    {isLoading ? <PartnerWallSkeleton count={6} label="Loading partners" /> : results.length > 0 && <PartnerWall partners={results} />}
    {!isLoading && results.length === 0 && !list.error && <p className="mt-8 text-sm text-slate">No partners of this type yet.</p>}
    {list.error && !results.length && <p className="mt-8 text-sm text-slate">{list.error}</p>}
    <LoadMoreSentinel list={list} placeholder={<PartnerWallSkeleton count={3} label="Loading more partners" />} />
  </div>
);
