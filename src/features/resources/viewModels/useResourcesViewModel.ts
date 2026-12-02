import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchResources, requestResourceDownload } from '../../../shared/models/apiService';
import type { Resource, ResourceCategory } from '../../../shared/models/types';

export type ResourceFilter = ResourceCategory | 'All';
const CATEGORIES: ResourceFilter[] = ['All', 'Membership', 'Sponsorship', 'Business Guides', 'Seminar Materials'];

/** ViewModel for the Resource & Download Center. */
export const useResourcesViewModel = () => {
  const { account, isActiveMember } = useSession();
  const { data: resources, isLoading } = useAsyncResource<Resource[]>(fetchResources, []);
  const [category, setCategory] = useState<ResourceFilter>('All');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, { ok: boolean; text: string }>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources
      .filter((r) => category === 'All' || r.category === category)
      .filter((r) => !q || `${r.title} ${r.description}`.toLowerCase().includes(q));
  }, [resources, category, query]);

  const download = async (r: Resource) => {
    setBusyId(r.id);
    const res = await requestResourceDownload(r.id, account);
    setMessages((m) => ({ ...m, [r.id]: { ok: res.ok, text: res.message } }));
    setBusyId(null);
  };

  return {
    categories: CATEGORIES,
    category,
    setCategory,
    query,
    setQuery,
    resources: filtered,
    isLoading,
    isActiveMember,
    isSignedIn: Boolean(account),
    busyId,
    messages,
    download,
    isPlaceholder: resources.some((r) => r.isPlaceholder),
  };
};
