import { useState } from 'react';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchContentCategories, fetchResourcesPage, requestResourceDownload } from '../../../shared/models/apiService';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { openInNewTab } from '../../../shared/utils/openInNewTab';
import type { Resource, ResourceCategory } from '../../../shared/models/types';

export type ResourceFilter = ResourceCategory | 'All';

/**
 * ViewModel for the Resource & Download Center. Category and search run in
 * the API; files are listed a batch at a time; a download link is only
 * asked for when the visitor clicks Download.
 */
export const useResourcesViewModel = () => {
  const { account, isActiveMember } = useSession();
  const [category, setCategory] = useState<ResourceFilter>('All');
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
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
