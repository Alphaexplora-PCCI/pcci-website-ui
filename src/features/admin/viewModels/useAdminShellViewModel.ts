import { useMemo, useState } from 'react';
import { getAdminCounts } from '../../../shared/models/adminService';
import { useAdminRevision, useAdminSession, useAdminToast, dismissToast } from './adminStore';

export const ADMIN_NAV = [
  { path: '/admin', label: 'Dashboard', end: true, count: null },
  { path: '/admin/applications', label: 'Applications', end: false, count: 'applications' },
  { path: '/admin/payments', label: 'Payments & ORs', end: false, count: 'payments' },
  { path: '/admin/members', label: 'Members', end: false, count: null },
  { path: '/admin/events', label: 'Events & check-in', end: false, count: null },
  { path: '/admin/content', label: 'Website content', end: false, count: null },
] as const;

/** Shell ViewModel: who is signed in, badge counts, toast, mobile menu. */
export const useAdminShellViewModel = () => {
  const { user, signOut } = useAdminSession();
  const rev = useAdminRevision();
  // Counts are cheap synchronous reads; recompute after every admin change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const counts = useMemo(() => getAdminCounts(), [rev]);
  const toast = useAdminToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = ADMIN_NAV.map((n) => ({ ...n, badge: n.count ? counts[n.count] : 0 }));
  return { user, signOut, nav, toast, dismissToast, menuOpen, setMenuOpen };
};
