import { fetchAdminDashboard, fetchAdminEvents } from '../../../shared/models/adminService';
import type { AdminDashboard, AdminEventSummary } from '../../../shared/models/types';
import { useAdminData } from './adminStore';

const EMPTY: AdminDashboard = {
  pendingApplications: 0,
  paymentsToVerify: 0,
  orsToIssue: 0,
  activeMembers: 0,
  expiringSoon: 0,
  upcomingEvents: 0,
  ticketsSold: 0,
  collectedThisMonth: 0,
  activity: [],
};

/** ViewModel for the admin dashboard: today's to-do list, figures, activity. */
export const useAdminDashboardViewModel = () => {
  const { data, isLoading } = useAdminData(fetchAdminDashboard, EMPTY);
  const { data: events } = useAdminData<AdminEventSummary[]>(fetchAdminEvents, []);
  const upcoming = events.filter((e) => e.event.status === 'upcoming').sort((a, b) => (a.event.date ?? '9').localeCompare(b.event.date ?? '9')).slice(0, 3);

  const todo = [
    { label: 'Applications to review', value: data.pendingApplications, to: '/admin/applications', hint: 'Check documents, then approve or decline.' },
    { label: 'Deposits to verify', value: data.paymentsToVerify, to: '/admin/payments', hint: 'Match bank deposit slips to the account statement.' },
    { label: 'Official Receipts to issue', value: data.orsToIssue, to: '/admin/payments?tab=or', hint: 'Record the OR number for each paid transaction.' },
    { label: 'Renewals due in 30 days', value: data.expiringSoon, to: '/admin/members?filter=due', hint: 'Send a reminder before the membership lapses.' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return { data, isLoading, todo, upcoming, greeting };
};
