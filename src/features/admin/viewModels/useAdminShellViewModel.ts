import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { fetchAdminCounts, fetchHappeningNow } from '../../../shared/models/adminService';
import type { HappeningNowEvent } from '../../../shared/models/types';
import { initials } from '../../../shared/utils/format';
import { useAdminData, useAdminSession, useAdminToast, dismissToast } from './adminStore';
import { useAdminTheme } from './useAdminTheme';

export type AdminNavIcon = 'dashboard' | 'applications' | 'payments' | 'members' | 'events' | 'content' | 'email';

type Counts = { applications: number; payments: number; emailChanges: number };

export const ADMIN_NAV: { path: string; label: string; end: boolean; icon: AdminNavIcon; count: keyof Counts | null }[] = [
  { path: '/admin', label: 'Dashboard', end: true, icon: 'dashboard', count: null },
  { path: '/admin/applications', label: 'Applications', end: false, icon: 'applications', count: 'applications' },
  { path: '/admin/payments', label: 'Payments & ORs', end: false, icon: 'payments', count: 'payments' },
  { path: '/admin/members', label: 'Members', end: false, icon: 'members', count: null },
  { path: '/admin/email-changes', label: 'Email changes', end: false, icon: 'email', count: 'emailChanges' },
  { path: '/admin/events', label: 'Events', end: false, icon: 'events', count: null },
  { path: '/admin/content', label: 'Manage content', end: false, icon: 'content', count: null },
];

/** Shell ViewModel: who is signed in, badge counts, toast, mobile menu, events happening now. */
export const useAdminShellViewModel = () => {
  const { user, signOut } = useAdminSession();
  // Badge counts: only once signed in, then after every admin change.
  const { data: counts } = useAdminData<Counts>(
    async () => (user ? { emailChanges: 0, ...(await fetchAdminCounts()) } : { applications: 0, payments: 0, emailChanges: 0 }),
    { applications: 0, payments: 0, emailChanges: 0 },
    [user?.email],
  );
  const toast = useAdminToast();
  const { theme, setTheme } = useAdminTheme();
  const { pathname } = useLocation();

  // Events with door check-in open now, checked again every 2 minutes, so the
  // scanner is one tap away on any admin page (handy on a phone at the door).
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), 120_000);
    return () => window.clearInterval(t);
  }, []);
  const { data: happening } = useAdminData<HappeningNowEvent[]>((signal) => (user ? fetchHappeningNow(signal).catch(() => []) : Promise.resolve([])), [], [user?.email, tick]);
  // Not on the event's own page, where the tabs are already there.
  const happeningNow = happening.filter((h) => pathname !== `/admin/events/${h.event.id}`);

  // The mobile menu closes whenever the page changes.
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  const nav = ADMIN_NAV.map((n) => ({ ...n, badge: n.count ? counts[n.count] : 0 }));
  return { user, userInitials: user ? initials(user.name) || 'S' : '', signOut, nav, toast, dismissToast, menuOpen, setMenuOpen, happeningNow, theme, setTheme };
};
