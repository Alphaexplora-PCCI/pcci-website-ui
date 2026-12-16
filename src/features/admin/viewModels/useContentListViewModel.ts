import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  deleteContent,
  fetchContentFacets,
  fetchContentNumbered,
  type ContentFacets,
  type ContentNumberedPage,
  type ContentSort,
  type ContentStatusFilter,
} from '../../../shared/models/adminService';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { formatDate } from '../../../shared/utils/format';
import { cardOf, keyOf, type AnyItem, type ContentCard, type SectionInfo } from './contentSchema';
import { useAdminAction, useAdminData } from './adminStore';

export interface ContentRow extends ContentCard {
  key: string;
  /** "Dec 15, 2026", when the item was last changed. */
  updated: string | null;
}

export const CONTENT_SORTS: { id: ContentSort; label: string; hint?: string }[] = [
  { id: 'default', label: 'Website order', hint: 'As visitors see it' },
  { id: 'newest', label: 'Recently added' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'name', label: 'Name A–Z' },
  { id: 'name_desc', label: 'Name Z–A' },
];

export const CONTENT_STATUSES: { id: ContentStatusFilter; label: string; hint: string }[] = [
  { id: 'all', label: 'All statuses', hint: 'Real content and sample text' },
  { id: 'published', label: 'Published', hint: 'Real content on the website' },
  { id: 'sample', label: 'Sample text', hint: 'Placeholders still to replace' },
];

/** Cards per page: three or four rows of the grid. */
export const CONTENT_PAGE_SIZE = 12;

const NO_PAGE: ContentNumberedPage & { key: string } = { key: '', items: [], page: 1, pageCount: 1, total: 0 };
const NO_FACETS: ContentFacets & { loaded: boolean } = { total: 0, published: 0, sample: 0, categories: [], loaded: false };

const isSort = (v: string | null): v is ContentSort => CONTENT_SORTS.some((s) => s.id === v);
const isStatus = (v: string | null): v is ContentStatusFilter => CONTENT_STATUSES.some((s) => s.id === v);

/**
 * ViewModel for one content section (News, Resources, Gallery, Officers,
 * Affiliates) as cards: counts on top, then search, category, status and
 * order, 12 cards a page. Category, status, order and page live in the URL
 * so Back from the editor returns to the same view.
 */
export const useContentListViewModel = (section: SectionInfo) => {
  const navigate = useNavigate();
  const { busy, run } = useAdminAction();
  const [params, setParams] = useSearchParams();
  const category = params.get('cat') ?? '';
  const statusParam = params.get('status');
  const status: ContentStatusFilter = isStatus(statusParam) ? statusParam : 'all';
  const sortParam = params.get('sort');
  const sort: ContentSort = isSort(sortParam) ? sortParam : 'default';
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);
  /** Any change but the page starts at page 1; the defaults leave the URL clean. */
  const setFilter = (next: { cat?: string; status?: ContentStatusFilter; sort?: ContentSort; page?: number }) => {
    const c = next.cat ?? category;
    const st = next.status ?? status;
    const so = next.sort ?? sort;
    const p = next.page ?? 1;
    setParams({ ...(c ? { cat: c } : {}), ...(st !== 'all' ? { status: st } : {}), ...(so !== 'default' ? { sort: so } : {}), ...(p > 1 ? { page: String(p) } : {}) }, { replace: true });
  };

  const [query, setQueryState] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const setQuery = (v: string) => {
    setQueryState(v);
    if (page > 1) setFilter({ page: 1 });
  };

  const filters = { q, category, status, sort };
  const key = `${section.id}|${q}|${category}|${status}|${sort}|${page}`;
  const list = useAdminData(
    (signal) => fetchContentNumbered(section.id, filters, page, CONTENT_PAGE_SIZE, signal).then((r) => ({ ...r, key })),
    NO_PAGE,
    [section.id, q, category, status, sort, page],
  );
  const data = list.data;
  const pageLoading = data.key !== key;
  // After a delete empties the last page, step back to the new last page.
  useEffect(() => {
    if (!pageLoading && data.items.length === 0 && page > 1 && data.pageCount < page) setFilter({ page: data.pageCount });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageLoading, data, page]);

  // Counts for the menus and the figures on top (the whole section, with the search).
  const facets = useAdminData((signal) => fetchContentFacets(section.id, { q, category, status }, signal).then((f) => ({ ...f, loaded: true })), NO_FACETS, [section.id, q, category, status]);
  const totals = useAdminData((signal) => fetchContentFacets(section.id, {}, signal).then((f) => ({ ...f, loaded: true })), NO_FACETS, [section.id]);

  const visible: ContentRow[] = data.items.map((item) => ({
    key: keyOf(section.id, item as AnyItem),
    ...cardOf(section.id, item as AnyItem),
    updated: item.updatedAt ? formatDate(item.updatedAt.slice(0, 10)) : null,
  }));

  const [toDelete, setToDelete] = useState<ContentRow | null>(null);
  const editPath = (key: string) => encodeURIComponent(key);
  const open = (key: string) => navigate(editPath(key));
  const startNew = () => navigate('new');
  const remove = async () => {
    if (!toDelete) return;
    const ok = await run('delete', () => deleteContent(section.id, toDelete.key), `Deleted “${toDelete.title}”.`);
    if (ok) setToDelete(null);
  };

  return {
    isLoading: list.isLoading && !data.key,
    pageLoading,
    page,
    pageCount: data.pageCount,
    total: data.total,
    setPage: (p: number) => setFilter({ page: p }),
    query,
    setQuery,
    category,
    setCategory: (c: string) => setFilter({ cat: c }),
    status,
    setStatus: (st: ContentStatusFilter) => setFilter({ status: st }),
    sort,
    setSort: (so: ContentSort) => setFilter({ sort: so }),
    facets: facets.data,
    totals: totals.data,
    filtered: Boolean(q || category || status !== 'all'),
    clearFilters: () => {
      setQueryState('');
      setFilter({ cat: '', status: 'all' });
    },
    visible,
    editPath,
    open,
    startNew,
    toDelete,
    setToDelete,
    remove,
    busy,
  };
};
