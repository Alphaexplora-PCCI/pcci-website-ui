import { memo } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { CalendarCheck, IdCard, LayoutDashboard, LogOut, Receipt, Store, UserPen } from 'lucide-react';
import { usePortalViewModel, PORTAL_NAV } from '../viewModels/usePortalViewModel';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { Loader } from '../../../shared/components/Loader';
import { initials } from '../../../shared/utils/format';
import { PortalOverview } from './PortalOverview';
import { PortalMembership } from './PortalMembership';
import { PortalProfile } from './PortalProfile';
import { PortalEvents } from './PortalEvents';
import { PortalPayments } from './PortalPayments';
import { EditAccountDialog } from './EditAccountDialog';
import { useEditAccountViewModel } from '../viewModels/useEditAccountViewModel';

const ICONS = [LayoutDashboard, IdCard, Store, CalendarCheck, Receipt];

/** Member Portal shell: sidebar (desktop) / tabs (mobile) + nested sections. */
export const Portal = memo(() => {
  const vm = usePortalViewModel();
  const edit = useEditAccountViewModel();
  const { pathname } = useLocation();
  if (vm.isRestoring) return <Loader />;
  if (!vm.account) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  const a = vm.account;
  const name = `${a.person.firstName} ${a.person.lastName}`;

  return (
    <div className="min-h-[85vh] bg-surface pb-24 pt-[68px]">
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900 font-bold text-gold-400">{initials(name)}</span>
            <div className="min-w-0">
              
              <h1 className="truncate text-xl font-bold text-navy-900">{name}</h1>
              <p className="truncate text-sm text-slate">{a.businessName}{a.memberId ? ` · ${a.memberId}` : ''}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={a.status} />
            <button type="button" onClick={() => edit.setOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:bg-surface">
              <UserPen className="h-4 w-4" /> Edit profile
            </button>
            <button type="button" onClick={vm.signOut} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:bg-surface">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
        <nav aria-label="Portal" className="no-scrollbar mx-auto flex w-full max-w-[1200px] gap-1 overflow-x-auto px-5 sm:px-8 lg:hidden">
          {PORTAL_NAV.map((n) => (
            <NavLink key={n.path} to={n.path} end={n.end} className={({ isActive }) => `shrink-0 border-b-2 px-3 py-3 text-sm font-semibold ${isActive ? 'border-gold-400 text-navy-900' : 'border-transparent text-slate'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-5 pt-8 sm:px-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <nav aria-label="Portal" className="sticky top-24 space-y-1">
            {PORTAL_NAV.map((n, i) => {
              const Icon = ICONS[i];
              return (
                <NavLink
                  key={n.path}
                  to={n.path}
                  end={n.end}
                  className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-white text-navy-900 shadow-sm ring-1 ring-line' : 'text-slate hover:bg-white/70 hover:text-navy-900'}`}
                >
                  <Icon className="h-4 w-4" /> {n.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0 lg:col-span-9">
          <Routes>
            <Route index element={<PortalOverview vm={vm} />} />
            <Route path="membership" element={<PortalMembership vm={vm} />} />
            <Route path="profile" element={<PortalProfile />} />
            <Route path="events" element={<PortalEvents />} />
            <Route path="payments" element={<PortalPayments />} />
            <Route path="*" element={<Navigate to="/portal" replace />} />
          </Routes>
        </div>
      </div>
      <EditAccountDialog vm={edit} />
    </div>
  );
});
Portal.displayName = 'Portal';
