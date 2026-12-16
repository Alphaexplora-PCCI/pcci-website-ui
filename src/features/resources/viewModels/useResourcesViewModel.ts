import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchContentCategories, fetchResourcesPage, requestResourceDownload } from '../../../shared/models/apiService';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { openInNewTab } from '../../../shared/utils/openInNewTab';
import type { Resource, ResourceCategory } from '../../../shared/models/types';

export type ResourceFilter = ResourceCategory | 'All';

/** The file type as a short upper-case label (PDF, DOCX, PPTX…), or "FILE" before one is uploaded. */
export const fileLabel = (r: Resource) => (r.hasFile === false || !r.fileType ? 'FILE' : r.fileType.toUpperCase().replace(/^\./, '').slice(0, 4));

/**
 * ViewModel for the Resource & Download Center. Category and search run in
 * the API and live in the URL (?cat=, ?q=); files are listed a batch at a
 * time; a download link is only asked for when the visitor clicks Download.
 */
export const useResourcesViewModel = () => {
  const { account, isActiveMember } = useSession();
  const [params, setParams] = useSearchParams();
  const category = (params.get('cat') ?? 'All') as ResourceFilter;
  const setCategory = (c: ResourceFilter) =>
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (c === 'All') next.delete('cat');
      else next.set('cat', c);
      return next;
    });
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const q = useDebouncedValue(query.trim(), 300);
  useEffect(() => {
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (q) next.set('q', q);
      else next.delete('q');
      return next;
    }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  const list = useInfiniteList<Resource>(
    (cursor, signal) => fetchResourcesPage({ category: category === 'All' ? undefined : category, q: q || undefined }, cursor, signal),
    [category, q],
    { errorMessage: 'Could not load the files.' },
  );
  // Categories come from the API: the Secretariat can add new ones.
  const { data: categoryList } = useAsyncResource<string[]>(() => fetchContentCategories('resources'), [], 'Could not load the categories.');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, { ok: boolean; text: string }>>({});


  const download = async (r: Resource) => {
    setBusyId(r.id);
    // Member-only files are checked by the API with the member's login.
    const text = await openInNewTab(async () => {
      const res = await requestResourceDownload(r.id);
      if (!res.ok || !res.url) throw new Error(res.message);
      return res.url;
    })
      .then(() => ({ ok: true, text: 'Download started.' }))
      .catch((e: Error) => ({ ok: false, text: e.message }));
    setMessages((m) => ({ ...m, [r.id]: text }));
    setBusyId(null);
  };

  return {
    categories: ['All', ...categoryList] as ResourceFilter[],
    category,
    setCategory,
    query,
    setQuery,
    resources: list.items,
    total: list.total ?? list.items.length,
    filtered: category !== 'All' || q !== '',
    clearFilters: () => {
      setQuery('');
      setCategory('All');
    },
    isLoading: list.isLoading,
    more: list,
    isActiveMember,
    isSignedIn: Boolean(account),
    busyId,
    messages,
    download,
    isPlaceholder: list.items.some((r) => r.isPlaceholder),
  };
};
