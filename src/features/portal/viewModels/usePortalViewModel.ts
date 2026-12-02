import { useMemo } from 'react';
import { useSession } from '../../../shared/hooks/useSession';
import { getEventById, getMembershipTiers } from '../../../shared/models/apiService';
import { daysUntil } from '../../../shared/utils/format';

export const PORTAL_NAV = [
  { path: '/portal', label: 'Overview', end: true },
  { path: '/portal/membership', label: 'Membership', end: false },
  { path: '/portal/profile', label: 'Business profile', end: false },
  { path: '/portal/events', label: 'Events & tickets', end: false },
  { path: '/portal/payments', label: 'Payments & receipts', end: false },
];

/** Shell ViewModel for the Member Portal (shared by all portal sections). */
export const usePortalViewModel = () => {
  const { account, refresh, signOut, isActiveMember } = useSession();
  const tier = useMemo(() => getMembershipTiers().find((t) => t.id === account?.tierId) ?? null, [account?.tierId]);
  const daysLeft = daysUntil(account?.expiresOn ?? null);
  const renewalDue = account?.status === 'EXPIRED' || (account?.status === 'ACTIVE' && daysLeft !== null && daysLeft <= 30);

  const upcomingTickets = useMemo(
    () =>
      (account?.registrations ?? [])
        .map((r) => ({ ...r, event: getEventById(r.eventId) }))
        .filter((r) => r.event?.status === 'upcoming'),
    [account?.registrations],
  );

  return { account, tier, daysLeft, renewalDue, isActiveMember, refresh, signOut, upcomingTickets, recentPayments: (account?.payments ?? []).slice(0, 3) };
};

export type PortalViewModel = ReturnType<typeof usePortalViewModel>;
