import { Search, X } from 'lucide-react';
import type { CategoryFilter } from '../viewModels/useMembersViewModel';

interface DirectoryFiltersProps {
  query: string;
  onQuery: (q: string) => void;
  categories: CategoryFilter[];
  category: CategoryFilter;
  onCategory: (c: CategoryFilter) => void;
  counts: Record<string, number>;
  resultCount: number;
}

/** Search box + category filter for the members directory. */
export const DirectoryFilters = ({ query, onQuery, categories, category, onCategory, counts, resultCount }: DirectoryFiltersProps) => (
  <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_12px_32px_-20px_rgba(11,22,64,0.3)] sm:p-5">
    <div className="flex flex-col gap-3 md:flex-row">
      <label className="relative flex-1">
        <span className="sr-only">Search members</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by business name, barangay or service"
          className="field-input pl-10 pr-10"
        />
        {query && (
          <button type="button" onClick={() => onQuery('')} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate hover:bg-surface" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </label>
      <label className="md:w-64">
        <span className="sr-only">Category</span>
        <select value={category} onChange={(e) => onCategory(e.target.value as CategoryFilter)} className="field-input cursor-pointer">
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All categories' : c} ({counts[c] ?? 0})
            </option>
          ))}
        </select>
      </label>
    </div>
    <p className="mt-3 text-sm text-slate" aria-live="polite">
      Showing <strong className="text-ink">{resultCount}</strong> {resultCount === 1 ? 'business' : 'businesses'}
      {category !== 'All' && <> in <strong className="text-ink">{category}</strong></>}
      {query && <> matching “{query}”</>}
    </p>
  </div>
);
