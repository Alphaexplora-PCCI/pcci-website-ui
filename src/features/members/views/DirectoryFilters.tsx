import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import type { IndustryFilter, SectorFilter, TypeFilter } from '../viewModels/useMembersViewModel';
import { Skel } from '../../../shared/components/Skeleton';
import { industryShort } from '../../../shared/models/content/industries';
import { RuleTabs } from '../../../shared/components/RuleTabs';

interface DirectoryFiltersProps {
  query: string;
  onQuery: (q: string) => void;
  /** All + the three sectors, with how many listings each has (null while unknown). */
  sectors: { value: SectorFilter; count: number | null }[];
  sector: SectorFilter;
  onSector: (v: SectorFilter) => void;
  /** Under "More filters". */
  moreOpen: boolean;
  onToggleMore: () => void;
  moreFilters: number;
  industries: IndustryFilter[];
  industry: IndustryFilter;
  onIndustry: (v: IndustryFilter) => void;
  barangays: string[];
  barangay: string;
  onBarangay: (v: string) => void;
  businessType: TypeFilter;
  onBusinessType: (v: TypeFilter) => void;
  resultCount: number;
  /** The first batch is still loading (the count isn't known yet). */
  isLoading?: boolean;
  activeFilters: number;
  onClear: () => void;
}

/**
 * The three sectors as tabs on a rule, then search; a specific industry, the barangay
 * and B2B/B2C under "More filters", so the bar stays calm.
 */
export const DirectoryFilters = (p: DirectoryFiltersProps) => (
  <div>
    <RuleTabs label="Sector" options={p.sectors.map(({ value, count }) => ({ value, count, label: value === 'All' ? 'All sectors' : value }))} value={p.sector} onChange={p.onSector} />
    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
      <label className="relative flex-1">
        <span className="sr-only">Search members</span>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate" />
        <input type="search" value={p.query} onChange={(e) => p.onQuery(e.target.value)} placeholder="Business name, product or service" className="field-input pr-10 pl-10" />
        {p.query && (
          <button type="button" onClick={() => p.onQuery('')} className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate hover:bg-surface" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </label>
      <button
        type="button"
        onClick={p.onToggleMore}
        aria-expanded={p.moreOpen}
        aria-controls="more-filters"
        className={`inline-flex h-[50px] shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors ${
          p.moreOpen ? 'border-night bg-night text-white' : 'border-line bg-white text-night hover:border-slate/40'
        }`}
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        More filters
        {p.moreFilters > 0 && <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs ${p.moreOpen ? 'bg-gold-400 text-night' : 'bg-night text-white'}`}>{p.moreFilters}</span>}
        <ChevronDown className={`h-4 w-4 transition-transform ${p.moreOpen ? 'rotate-180' : ''}`} aria-hidden />
      </button>
    </div>

    {p.moreOpen && (
      <div id="more-filters" className="mt-4 grid gap-3 border-y border-night/15 bg-white p-4 md:grid-cols-3">
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-slate">Industry</span>
          <select value={p.industry} onChange={(e) => p.onIndustry(e.target.value as IndustryFilter)} className="field-input cursor-pointer">
            {p.industries.map((i) => (
              <option key={i} value={i}>
                {i === 'All' ? (p.sector === 'All' ? 'All industries' : `All in ${p.sector}`) : industryShort(i)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-slate">Barangay</span>
          <select value={p.barangay} onChange={(e) => p.onBarangay(e.target.value)} className="field-input cursor-pointer">
            {p.barangays.map((b) => (
              <option key={b} value={b}>
                {b === 'All' ? 'All barangays' : b}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate" id="type-label">
            Business type
          </span>
          <div className="flex rounded-lg border border-line p-1" role="radiogroup" aria-labelledby="type-label">
            {(['All', 'B2B', 'B2C'] as TypeFilter[]).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={p.businessType === t}
                onClick={() => p.onBusinessType(t)}
                className={`flex-1 rounded-md py-2 text-sm font-semibold ${p.businessType === t ? 'bg-navy-900 text-white' : 'text-ink hover:bg-surface'}`}
              >
                {t === 'All' ? 'All' : t}
              </button>
            ))}
          </div>
        </div>
      </div>
    )}

    <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate">
      {p.isLoading ? (
        <Skel className="h-4 w-36" />
      ) : (
        <p aria-live="polite">
          Showing <strong className="text-ink">{p.resultCount}</strong> {p.resultCount === 1 ? 'member' : 'members'}
        </p>
      )}
      {p.activeFilters > 0 && (
        <button type="button" onClick={p.onClear} className="font-semibold text-royal-600 hover:text-navy-900">
          Clear filters ({p.activeFilters})
        </button>
      )}
    </div>
  </div>
);
