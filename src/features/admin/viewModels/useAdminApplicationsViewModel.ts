import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchApplicationCounts, fetchApplicationsPage } from '../../../shared/models/adminService';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { fetchMembershipTiers } from '../../../shared/models/apiService';
import type { MembershipApplication, MembershipTier } from '../../../shared/models/types';
import { useAdminData, useAdminList } from './adminStore';

export type ApplicationFilter = 'PENDING_REVIEW' | 'APPROVED_FOR_PAYMENT' | 'ACTIVE' | 'REJECTED' | 'all';

export const APPLICATION_FILTERS: { id: ApplicationFilter; label: string }[] = [
  { id: 'PENDING_REVIEW', label: 'To review' },
  { id: 'APPROVED_FOR_PAYMENT', label: 'Awaiting payment' },
  { id: 'ACTIVE', label: 'Paid & active' },
  { id: 'REJECTED', label: 'Not approved' },
  { id: 'all', label: 'All' },
];

/**
 * ViewModel for Admin › Applications: the vetting queue (table).
 * Loads one batch of the selected tab at a time (more as you scroll); the
 * search runs on the server, and the tab counts come from one small request.
 */
export const useAdminApplicationsViewModel = () => {
  const [params, setParams] = useSearchParams();
  const filter = (APPLICATION_FILTERS.some((f) => f.id === params.get('status')) ? params.get('status') : 'PENDING_REVIEW') as ApplicationFilter;
  const setFilter = (f: ApplicationFilter) => setParams(f === 'PENDING_REVIEW' ? {} : { status: f }, { replace: true });
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);

  const list = useAdminList<MembershipApplication>((cursor, signal) => fetchApplicationsPage(filter, q, cursor, signal), [filter, q]);
  const { data: counts, isLoading: countsLoading } = useAdminData<Record<string, number>>((signal) => fetchApplicationCounts(q, signal), {}, [q]);
  const { data: tiers } = useAdminData<MembershipTier[]>(() => fetchMembershipTiers(), []);

  const tierName = (a: MembershipApplication) => tiers.find((t) => t.id === a.tierId)?.name ?? a.tierId;

  return { isLoading: list.isLoading, visible: list.items, more: list, counts, countsLoading, filter, setFilter, query, setQuery, tierName };
};
