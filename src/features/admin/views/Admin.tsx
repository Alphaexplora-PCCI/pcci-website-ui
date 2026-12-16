import { memo, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, Navigate, NavLink, Route, Routes, useParams } from 'react-router';
import { X } from 'lucide-react';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import { useAdminShellViewModel } from '../viewModels/useAdminShellViewModel';
import { Seal } from '../../../shared/components/Seal';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import { AdminApplications } from './AdminApplications';
import { AdminApplicationReview } from './AdminApplicationReview';
import { AdminPayments } from './AdminPayments';
import { AdminMembers } from './AdminMembers';
import { AdminContentHub } from './AdminContentHub';
import { AdminEvents } from './AdminEvents';
import { AdminEventManage } from './AdminEventManage';
import { AdminEventWizard } from './AdminEventWizard';
import { AdminContentList } from './AdminContentList';
import { AdminContentWizard } from './AdminContentWizard';
import { AdminEmailChanges } from './AdminEmailChanges';
import { ThemeSwitch } from './adminUi';

/** /admin/content/events/… → /admin/events/… */
const OldEventLink = () => {
  const rest = useParams()['*'];
  return <Navigate to={`/admin/events${rest ? `/${rest}` : ''}`} replace />;
};

/**
 * Admin (Secretariat) panel shell. Page structure follows the ROG CMS
 * admin; the look is a quiet register: a light sidebar of plain text links
 * with counts, the seal, and a phone top bar with a Menu drawer.
 */
export const Admin = memo(() => {
  const vm = useAdminShellViewModel();

  // The drawer closes with Escape.
  const { menuOpen, setMenuOpen } = vm;
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, setMenuOpen]);

  if (!vm.user) return <AdminLogin />;

  const nav = (
    <nav aria-label="Admin">
      <ul>
        {vm.nav.map((n) => (
          <li key={n.path}>
            <NavLink
              to={n.path}
              end={n.end}
              className={({ isActive }) =>
                `relative flex items-baseline justify-between gap-3 py-2 pl-4 text-[15px] transition-colors before:absolute before:top-2 before:bottom-2 before:left-0 before:w-0.5 ${
                  isActive ? 'font-medium text-adm-strong before:bg-adm-strong' : 'text-adm-muted hover:text-adm-strong before:bg-transparent'
                }`
              }
            >
              {n.label}
              {n.badge > 0 && <span className="adm-num text-[12px] text-adm-danger-text">{n.badge}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );

  const account = (
    <div className="text-[13px] leading-relaxed">
      <p className="text-adm-strong">{vm.user.name}</p>
      <p className="truncate text-adm-muted">{vm.user.email}</p>
      <p className="mt-2 flex gap-4">
        <Link to="/" className="text-adm-text underline decoration-adm-line-strong underline-offset-[3px] hover:decoration-current">
          View website
        </Link>
        <button type="button" onClick={vm.signOut} className="text-adm-text underline decoration-adm-line-strong underline-offset-[3px] hover:decoration-current">
          Log out
        </button>
      </p>
    </div>
  );

  return (
    <div className="admin-ui min-h-svh">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-adm-line bg-adm-ground px-6 py-8 lg:flex">
        <Link to="/admin" className="flex items-center gap-3">
          <Seal size={34} />
          <span className="leading-tight">
            <span className="adm-head block text-[16px] font-semibold text-adm-strong">PCCI New Marikina</span>
            <span className="block text-[13px] text-adm-muted">Secretariat</span>
          </span>
        </Link>
        <div className="mt-10 -ml-4 flex-1">{nav}</div>
        <div className="space-y-5 border-t border-adm-line pt-5">
          <ThemeSwitch value={vm.theme} onChange={vm.setTheme} />
          {account}
        </div>
      </aside>

      {/* Phone / tablet top bar + Menu drawer */}
      <div className="sticky top-0 z-40 border-b border-adm-line bg-adm-ground lg:hidden">
        <div className="flex h-14 items-center justify-between px-5">
          <Link to="/admin" className="flex items-center gap-2.5">
            <Seal size={28} />
            <span className="adm-head text-[16px] font-semibold text-adm-strong">Secretariat</span>
          </Link>
          <button type="button" onClick={() => vm.setMenuOpen(!vm.menuOpen)} aria-expanded={vm.menuOpen} aria-controls="admin-drawer" className="text-sm text-adm-strong underline decoration-adm-line-strong underline-offset-[3px]">
            {vm.menuOpen ? 'Close' : 'Menu'}
            {!vm.menuOpen && vm.nav.some((n) => n.badge > 0) && <span className="adm-num ml-1.5 text-[12px] text-adm-danger-text no-underline">{vm.nav.reduce((s, n) => s + n.badge, 0)}</span>}
          </button>
        </div>
        <AnimatePresence>
          {vm.menuOpen && (
            <motion.div id="admin-drawer" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden border-t border-adm-line">
              <div className="space-y-5 px-5 pt-3 pb-5">
                <div className="-ml-4">{nav}</div>
                <div className="space-y-4 border-t border-adm-line pt-4">
                  <ThemeSwitch value={vm.theme} onChange={vm.setTheme} />
                  {account}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div id="admin-main" className="min-w-0 lg:pl-64">
        {vm.happeningNow.length > 0 && (
          <nav aria-label="Happening now" className="sticky top-14 z-30 border-b border-adm-line bg-adm-panel lg:top-0">
            {vm.happeningNow.map((h) => (
              <Link
                key={h.event.id}
                to={`/admin/events/${h.event.id}?tab=checkin`}
                className="flex items-center gap-3 border-t border-adm-line px-5 py-3 first:border-t-0 hover:bg-adm-subtle sm:px-8 lg:px-10"
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden>
                  <span className="absolute inset-0 animate-ping rounded-full bg-adm-success-text opacity-60 motion-reduce:hidden" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-adm-success-text" />
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block text-[12px] text-adm-muted">Happening now · door check-in open</span>
                  <span className="block truncate font-medium text-adm-strong">{h.event.title}</span>
                </span>
                <span className="adm-num hidden shrink-0 text-[13px] text-adm-muted sm:block">
                  {h.checkedIn} of {h.ticketsSold} in
                </span>
                <span className="shrink-0 border border-adm-line-strong px-3 py-1.5 text-[13px] font-medium text-adm-strong">Scan tickets</span>
              </Link>
            ))}
          </nav>
        )}
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="applications/:id" element={<AdminApplicationReview />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="members" element={<AdminMembers />} />
          <Route path="email-changes" element={<AdminEmailChanges />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="events/new" element={<AdminEventWizard />} />
          <Route path="events/:id" element={<AdminEventManage />} />
          <Route path="events/:id/edit" element={<AdminEventWizard />} />
          <Route path="content" element={<AdminContentHub />} />
          {/* Events moved out of Manage content into their own tab; old links still work. */}
          <Route path="content/events/*" element={<OldEventLink />} />
          <Route path="content/:section" element={<AdminContentList />} />
          <Route path="content/:section/new" element={<AdminContentWizard />} />
          <Route path="content/:section/:key" element={<AdminContentWizard />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>

      {/* Notifications, top right */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[110] flex justify-center px-4 sm:justify-end sm:px-6" aria-live="polite">
        <AnimatePresence>
          {vm.toast && (
            <motion.div
              key={vm.toast.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 border border-adm-line-strong border-l-2 bg-adm-panel px-4 py-3 text-sm text-adm-text shadow-[var(--adm-shadow-pop)] ${vm.toast.tone === 'error' ? 'border-l-adm-danger' : 'border-l-adm-success-text'}`}
            >
              <span className="flex-1">{vm.toast.text}</span>
              <button type="button" onClick={vm.dismissToast} aria-label="Dismiss" className="text-adm-faint hover:text-adm-strong">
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
