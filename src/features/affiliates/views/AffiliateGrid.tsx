import { Globe, Mail, Phone } from 'lucide-react';
import type { Affiliate } from '../../../shared/models/types';
import type { AffiliateFilter } from '../viewModels/useAffiliatesViewModel';
import { Notice } from '../../../shared/components/Notice';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { PartnerMark } from '../../../shared/components/PartnerMark';
import { RegisterRule } from '../../../shared/components/RegisterRule';
import { RuleTabs } from '../../../shared/components/RuleTabs';
import { Skel, SkeletonGroup } from '../../../shared/components/Skeleton';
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

/** No. · Institution · Partnership (desktop). */
const COLS = 'grid-cols-[2.75rem_minmax(0,1fr)] sm:grid-cols-[3.5rem_minmax(0,1fr)] lg:grid-cols-[4.5rem_minmax(0,22rem)_minmax(0,1fr)]';

/** A partner as an entry in the register: seal, name, type, contacts, then what the partnership does and what members get. */
const AffiliateEntry = ({ a, no }: { a: Affiliate; no: number }) => (
  <li className={`grid gap-x-6 gap-y-4 border-b border-night/15 px-1 py-7 sm:px-3 ${COLS}`}>
    <span className="pt-1 font-display text-lg font-bold text-slate tabular-nums lg:text-xl">
      <span className="sr-only">Entry </span>
      {String(no).padStart(3, '0')}
    </span>
    <div className="flex min-w-0 items-start gap-4">
      <PartnerMark partner={a} size={60} />
      <div className="min-w-0">
        <h3 className="font-display text-xl leading-tight font-bold text-night">
          {a.name}
          {a.isPlaceholder && <PlaceholderBadge className="ml-2 align-middle text-slate" />}
        </h3>
        <p className="mt-1.5 text-[11px] font-bold tracking-[0.14em] text-cobalt-deep uppercase">{a.type}</p>
        {(a.contactNumber || a.email || a.website) && (
          <p className="mt-3 flex flex-col gap-1 text-sm">
            {a.contactNumber && (
              <a href={`tel:${a.contactNumber}`} className="inline-flex items-center gap-1.5 font-semibold text-royal-600 hover:text-navy-900">
                <Phone className="h-4 w-4" aria-hidden /> {a.contactNumber}
              </a>
            )}
            {a.email && (
              <a href={`mailto:${a.email}`} className="inline-flex min-w-0 items-center gap-1.5 font-semibold break-all text-royal-600 hover:text-navy-900">
                <Mail className="h-4 w-4 shrink-0" aria-hidden /> {a.email}
              </a>
            )}
            {a.website && (
              <a href={a.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-royal-600 hover:text-navy-900">
                <Globe className="h-4 w-4" aria-hidden /> Website
              </a>
            )}
          </p>
        )}
      </div>
    </div>
    <div className="col-start-2 min-w-0 lg:col-start-auto">
      <p className="leading-relaxed text-ink">{a.partnershipRole}</p>
      {a.memberBenefits.length > 0 && (
        <div className="mt-4 border-l-2 border-gold-400 pl-4">
          <p className="text-[11px] font-bold tracking-[0.14em] text-slate uppercase">What members get</p>
          <ul className="mt-1.5 space-y-1">
            {a.memberBenefits.map((b) => (
              <li key={b} className="text-sm text-ink">
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  </li>
);

const EntrySkeletons = ({ count, label }: { count: number; label: string }) => (
  <SkeletonGroup label={label}>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={`grid gap-x-6 gap-y-4 border-b border-night/15 px-1 py-7 sm:px-3 ${COLS}`}>
        <Skel className="h-5 w-9" />
        <div className="flex gap-4">
          <Skel circle className="h-[60px] w-[60px] shrink-0" />
          <div className="flex-1 space-y-2">
            <Skel className="h-5 w-3/4" />
            <Skel className="h-3 w-1/3" />
          </div>
        </div>
        <div className="col-start-2 space-y-2 lg:col-start-auto">
          <Skel className="h-4 w-full" />
          <Skel className="h-4 w-5/6" />
          <Skel className="mt-3 h-14 w-2/3" />
        </div>
      </div>
    ))}
  </SkeletonGroup>
);

/** Partner types as tabs, then the partners as register entries. */
export const AffiliateGrid = ({ results, types, type, onType, isLoading, isPlaceholder, list }: AffiliateGridProps) => (
  <div>
    <RuleTabs label="Partner type" options={types.map((t) => ({ value: t, label: t === 'All' ? 'All partners' : t }))} value={type} onChange={onType} />

    {isPlaceholder && (
      <Notice tone="sample" className="mt-6">
        Some listings are samples (marked). Partnership details will be confirmed by the Secretariat.
      </Notice>
    )}

    <RegisterRule className="mt-6" />
    <div aria-hidden className="hidden gap-x-6 px-3 pt-4 pb-3 text-[11px] font-bold tracking-[0.14em] text-slate uppercase lg:grid lg:grid-cols-[4.5rem_minmax(0,22rem)_minmax(0,1fr)]">
      <span>No.</span>
      <span>Institution</span>
      <span>Partnership</span>
    </div>
    {isLoading ? (
      <EntrySkeletons count={4} label="Loading partners" />
    ) : (
      results.length > 0 && (
        <ol className="border-t border-night/15">
          {results.map((a, i) => (
            <AffiliateEntry key={a.id} a={a} no={i + 1} />
          ))}
        </ol>
      )
    )}
    {!isLoading && results.length === 0 && !list.error && <p className="mt-8 text-sm text-slate">No partners of this type yet.</p>}
    {list.error && !results.length && <p className="mt-8 text-sm text-slate">{list.error}</p>}
    <LoadMoreSentinel list={list} placeholder={<EntrySkeletons count={2} label="Loading more partners" />} />
  </div>
);
