import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { fetchMemberBySlug, fetchMemberFacets, fetchMembersPage, fetchRelatedMembers } from '../../../shared/models/apiService';
import type { Industry, Member } from '../../../shared/models/types';

export type IndustryFilter = Industry | 'All';
export type TypeFilter = 'All' | 'B2B' | 'B2C';

const NO_FACETS = { total: 0, hasSamples: false, industries: [] as { value: string; count: number }[], barangays: [] as { value: string; count: number }[] };

/**
 * ViewModel for the Members directory. Search and filters run in the API;
 * results arrive a batch at a time as the visitor scrolls. Typing waits for
 * a short pause, so a search is one request, not one per letter.
 */
export const useMembersViewModel = () => {
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState<IndustryFilter>('All');
  const [barangay, setBarangay] = useState('All');
  const [businessType, setBusinessType] = useState<TypeFilter>('All');
  const q = useDebouncedValue(query.trim(), 300);

  const { data: facets } = useAsyncResource(() => fetchMemberFacets(), NO_FACETS);
  const list = useInfiniteList<Member>(
    (cursor, signal) =>
      fetchMembersPage(
        {
          q: q || undefined,
          industry: industry === 'All' ? undefined : industry,
          barangay: barangay === 'All' ? undefined : barangay,
          businessType: businessType === 'All' ? undefined : businessType,
        },
        cursor,
        signal,
      ),
    [q, industry, barangay, businessType],
    { errorMessage: 'Could not load the directory.' },
  );

  const activeFilters = [industry !== 'All', barangay !== 'All', businessType !== 'All', query.trim() !== ''].filter(Boolean).length;

  const clear = () => {
    setQuery('');
    setIndustry('All');
    setBarangay('All');
    setBusinessType('All');
  };

  return {
    total: facets.total,
    results: list.items,
    resultCount: list.total ?? list.items.length,
    industries: ['All', ...facets.industries.map((f) => f.value)] as IndustryFilter[],
    barangays: ['All', ...facets.barangays.map((f) => f.value)],
    query,
    setQuery,
    industry,
    setIndustry,
    barangay,
    setBarangay,
    businessType,
    setBusinessType,
    activeFilters,
    clear,
    isLoading: list.isLoading,
    error: list.error,
    isPlaceholder: facets.hasSamples,
    more: list,
  };
};

/**
 * ViewModel for a single member profile page. The profile loads straight
 * away; related members only once that block scrolls into view.
 */
export const useMemberProfileViewModel = (slug: string, relatedInView = false) => {
  const { data: member, isLoading } = useAsyncResource<Member | null>((signal) => fetchMemberBySlug(slug, signal), null, 'Could not load profile.', [slug]);
  const { data: related } = useAsyncResource<Member[]>(
    (signal) => (member ? fetchRelatedMembers(member.industry, member.slug, signal) : Promise.resolve([])),
    [],
    'Could not load related members.',
    [member?.slug],
    { enabled: relatedInView && Boolean(member) },
  );
  return { member, related, isLoading, notFound: !isLoading && !member };
};
