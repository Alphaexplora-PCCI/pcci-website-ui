import { useMemo } from 'react';
import { useMembershipTiers } from '../../../shared/hooks/useMembershipTiers';
import { useSession } from '../../../shared/hooks/useSession';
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
  const { account, isRestoring, refresh, signOut, isActiveMember } = useSession();
  const { tierById } = useMembershipTiers();
  const tier = tierById(account?.tierId);
  const daysLeft = daysUntil(account?.expiresOn ?? null);
  const renewalDue = account?.status === 'EXPIRED' || (account?.status === 'ACTIVE' && daysLeft !== null && daysLeft <= 30);

  const upcomingTickets = useMemo(
    () =>
      (account?.registrations ?? [])
        .filter((r) => r.event?.status === 'upcoming' && !r.event.cancelled),
    [account?.registrations],
  );

  return { account, isRestoring, tier, daysLeft, renewalDue, isActiveMember, refresh, signOut, upcomingTickets, recentPayments: (account?.payments ?? []).slice(0, 3) };
};

export type PortalViewModel = ReturnType<typeof usePortalViewModel>;
