import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchMembers } from '../../../shared/models/apiService';
import type { Member, MemberCategory } from '../../../shared/models/types';

export type CategoryFilter = MemberCategory | 'All';

/** ViewModel for the Members directory: loading, search and category filter. */
export const useMembersViewModel = () => {
  const { data: members, isLoading, error } = useAsyncResource<Member[]>(fetchMembers, [], 'Could not load the directory.');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');

  const categories = useMemo<CategoryFilter[]>(
    () => ['All', ...Array.from(new Set(members.map((m) => m.category))).sort()],
    [members],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: members.length };
    members.forEach((m) => (c[m.category] = (c[m.category] ?? 0) + 1));
    return c;
  }, [members]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => category === 'All' || m.category === category)
      .filter((m) => !q || [m.businessName, m.category, m.barangay, m.blurb].some((f) => f.toLowerCase().includes(q)))
      .sort((a, b) => a.businessName.localeCompare(b.businessName));
  }, [members, query, category]);

  const clear = () => {
    setQuery('');
    setCategory('All');
  };

  return {
    members,
    results,
    categories,
    counts,
    query,
    setQuery,
    category,
    setCategory,
    clear,
    isLoading,
    error,
    isPlaceholder: members.some((m) => m.isPlaceholder),
  };
};
