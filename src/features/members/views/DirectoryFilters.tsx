import { Search, X } from 'lucide-react';
import type { IndustryFilter, TypeFilter } from '../viewModels/useMembersViewModel';
import { Skel } from '../../../shared/components/Skeleton';

interface DirectoryFiltersProps {
  query: string;
  onQuery: (q: string) => void;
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

/** Search + filters for the members directory. */
export const DirectoryFilters = (p: DirectoryFiltersProps) => (
  <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_12px_32px_-20px_rgba(11,22,64,0.3)] sm:p-5">
    <div className="grid gap-3 md:grid-cols-12">
      <label className="relative md:col-span-5">
        <span className="sr-only">Search members</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
        <input type="search" value={p.query} onChange={(e) => p.onQuery(e.target.value)} placeholder="Business name, product or service" className="field-input pl-10 pr-10" />
        {p.query && (
          <button type="button" onClick={() => p.onQuery('')} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate hover:bg-surface" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </label>
      <label className="md:col-span-3">
        <span className="sr-only">Industry</span>
        <select value={p.industry} onChange={(e) => p.onIndustry(e.target.value as IndustryFilter)} className="field-input cursor-pointer">
          {p.industries.map((c) => <option key={c} value={c}>{c === 'All' ? 'All industries' : c}</option>)}
        </select>
      </label>
      <label className="md:col-span-2">
        <span className="sr-only">Barangay</span>
        <select value={p.barangay} onChange={(e) => p.onBarangay(e.target.value)} className="field-input cursor-pointer">
          {p.barangays.map((b) => <option key={b} value={b}>{b === 'All' ? 'All barangays' : b}</option>)}
        </select>
      </label>
      <div className="flex rounded-lg border border-line p-1 md:col-span-2" role="radiogroup" aria-label="Business type">
        {(['All', 'B2B', 'B2C'] as TypeFilter[]).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={p.businessType === t}
            onClick={() => p.onBusinessType(t)}
            className={`flex-1 rounded-md py-2 text-sm font-semibold ${p.businessType === t ? 'bg-navy-900 text-white' : 'text-ink hover:bg-surface'}`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
    <div className="mt-3 flex items-center justify-between gap-3 text-sm text-slate">
      {p.isLoading ? (
        <Skel className="h-4 w-36" />
      ) : (
        <p aria-live="polite">
          Showing <strong className="text-ink">{p.resultCount}</strong> {p.resultCount === 1 ? 'business' : 'businesses'}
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
