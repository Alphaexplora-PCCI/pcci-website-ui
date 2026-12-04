import { memo, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { ArrowUpRight, CheckCircle2, LogOut, TriangleAlert, X } from 'lucide-react';
import { useAdminShellViewModel } from '../viewModels/useAdminShellViewModel';
import { Seal } from '../../../shared/components/Seal';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import { AdminApplications } from './AdminApplications';
import { AdminPayments } from './AdminPayments';
import { AdminMembers } from './AdminMembers';
import { AdminEvents } from './AdminEvents';
import { AdminEventManage } from './AdminEventManage';
import { AdminContent } from './AdminContent';

/**
 * Admin (Secretariat) panel: one admin role. Shell = Night sidebar on
 * desktop, a top bar + scrolling tab strip on mobile, nested sections.
 */
export const Admin = memo(() => {
  const vm = useAdminShellViewModel();
  const { pathname } = useLocation();
  // Keep the active tab visible in the mobile tab strip.
  useEffect(() => {
    document.querySelector('[data-admin-tabs] [aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [pathname]);
  if (!vm.user) return <AdminLogin />;

  return (
    <div className="min-h-svh bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh flex-col bg-night text-white lg:flex">
        <Link to="/admin" className="flex items-center gap-3 px-6 pt-7 pb-8">
          <Seal size={40} />
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold">Secretariat</span>
            <span className="block text-xs text-white/55">PCCI New Marikina</span>
          </span>
        </Link>
        <nav aria-label="Admin" className="flex-1 space-y-0.5 px-3">
          {vm.nav.map((n) => (
            <NavLink
              key={n.path}
              to={n.path}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors ${isActive ? 'bg-white text-night' : 'text-white/75 hover:bg-white/8 hover:text-white'}`
              }
            >
              {n.label}
              {n.badge > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-gold-400 px-1.5 text-xs font-bold text-night tabular-nums">{n.badge}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 px-6 py-5 text-sm">
          <p className="font-semibold">{vm.user.name}</p>
          <p className="truncate text-white/55">{vm.user.email}</p>
          <div className="mt-4 flex items-center gap-4">
            <Link to="/" className="inline-flex items-center gap-1 font-semibold text-gold-400 hover:text-white">
              View website <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button type="button" onClick={vm.signOut} className="inline-flex items-center gap-1.5 font-semibold text-white/70 hover:text-white">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 bg-night text-white lg:hidden">
        <div className="flex h-14 items-center justify-between px-5">
          <Link to="/admin" className="flex items-center gap-2.5">
            <Seal size={30} />
            <span className="font-display text-base font-bold">Secretariat</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link to="/" className="grid h-10 w-10 place-items-center rounded-lg text-white/75 hover:text-white" aria-label="View website">
              <ArrowUpRight className="h-5 w-5" />
            </Link>
            <button type="button" onClick={vm.signOut} className="grid h-10 w-10 place-items-center rounded-lg text-white/75 hover:text-white" aria-label="Log out">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
        <nav aria-label="Admin" data-admin-tabs className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
          {vm.nav.map((n) => (
            <NavLink
              key={n.path}
              to={n.path}
              end={n.end}
              className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${isActive ? 'bg-white text-night' : 'text-white/75'}`}
            >
              {n.label}
              {n.badge > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold-400 px-1 text-[11px] font-bold text-night">{n.badge}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div id="admin-main" className="min-w-0">
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="members" element={<AdminMembers />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="events/:id" element={<AdminEventManage />} />
          <Route path="content" element={<AdminContent />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>

      {/* Toast */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center p-4 sm:justify-end sm:p-6" aria-live="polite">
        <AnimatePresence>
          {vm.toast && (
            <motion.div
              key={vm.toast.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl px-4 py-3 text-[15px] shadow-[0_20px_40px_-20px_rgba(10,15,46,0.6)] ${vm.toast.tone === 'error' ? 'bg-maroon-700 text-white' : 'bg-night text-white'}`}
            >
              {vm.toast.tone === 'error' ? <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-jade" />}
              <span className="flex-1">{vm.toast.text}</span>
              <button type="button" onClick={vm.dismissToast} aria-label="Dismiss" className="-mr-1 text-white/60 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
Admin.displayName = 'Admin';
