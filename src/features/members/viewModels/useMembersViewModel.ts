import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchMembers } from '../../../shared/models/apiService';
import type { BusinessType, Industry, Member } from '../../../shared/models/types';

export type IndustryFilter = Industry | 'All';
export type TypeFilter = 'All' | 'B2B' | 'B2C';

/** ViewModel for the Members directory: search + industry, barangay and business-type filters. */
export const useMembersViewModel = () => {
  const { data: members, isLoading, error } = useAsyncResource<Member[]>(fetchMembers, [], 'Could not load the directory.');
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState<IndustryFilter>('All');
  const [barangay, setBarangay] = useState('All');
  const [businessType, setBusinessType] = useState<TypeFilter>('All');

  const industries = useMemo<IndustryFilter[]>(() => ['All', ...Array.from(new Set(members.map((m) => m.industry))).sort()], [members]);
  const barangays = useMemo(() => ['All', ...Array.from(new Set(members.map((m) => m.barangay))).sort()], [members]);

  const matchesType = (t: BusinessType) => businessType === 'All' || t === businessType || t === 'B2B & B2C';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => industry === 'All' || m.industry === industry)
      .filter((m) => barangay === 'All' || m.barangay === barangay)
      .filter((m) => matchesType(m.businessType))
      .filter((m) => !q || [m.businessName, m.industry, m.barangay, m.tagline, ...m.products].some((f) => f.toLowerCase().includes(q)))
      .sort((a, b) => a.businessName.localeCompare(b.businessName));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members, query, industry, barangay, businessType]);

  const activeFilters = [industry !== 'All', barangay !== 'All', businessType !== 'All', query.trim() !== ''].filter(Boolean).length;

  const clear = () => {
    setQuery('');
    setIndustry('All');
    setBarangay('All');
    setBusinessType('All');
  };

  return {
    total: members.length,
    results,
    industries,
    barangays,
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
    isLoading,
    error,
    isPlaceholder: members.some((m) => m.isPlaceholder),
  };
};

/** ViewModel for a single member profile page. */
export const useMemberProfileViewModel = (slug: string) => {
  const { data: members, isLoading } = useAsyncResource<Member[]>(fetchMembers, [], 'Could not load profile.', [slug]);
  const member = members.find((m) => m.slug === slug) ?? null;
  const related = useMemo(
    () => members.filter((m) => m.slug !== slug && m.industry === member?.industry).slice(0, 3),
    [members, slug, member?.industry],
  );
  return { member, related, isLoading, notFound: !isLoading && !member };
};
