import { useState } from 'react';
import { fetchAdminEvents } from '../../../shared/models/adminService';
import type { AdminEventSummary } from '../../../shared/models/types';
import { useAdminData } from './adminStore';

/** ViewModel for Admin › Events: upcoming / past list with ticket and check-in figures. */
export const useAdminEventsViewModel = () => {
  const { data, isLoading } = useAdminData<AdminEventSummary[]>(fetchAdminEvents, []);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const byDate = (a: AdminEventSummary, b: AdminEventSummary) => (a.event.date ?? '9999').localeCompare(b.event.date ?? '9999');
  const upcoming = data.filter((e) => e.event.status === 'upcoming').sort(byDate);
  const past = data.filter((e) => e.event.status === 'past').sort((a, b) => byDate(b, a));
  return { isLoading, tab, setTab, upcoming, past, visible: tab === 'upcoming' ? upcoming : past };
};
