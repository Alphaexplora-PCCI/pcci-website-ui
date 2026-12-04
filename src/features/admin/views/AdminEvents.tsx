import { Link } from 'react-router';
import { Plus } from 'lucide-react';
import { useAdminEventsViewModel } from '../viewModels/useAdminEventsViewModel';
import { formatPesoStrict } from '../../../shared/utils/format';
import { AdminPage, Blank, Loading, RuledList, Tabs } from './adminUi';

/** Events: list with ticket, check-in and collection figures. */
export const AdminEvents = () => {
  const vm = useAdminEventsViewModel();
  return (
    <AdminPage
      title="Events & check-in"
      intro="Publish events, see who’s coming, export the attendee list and check guests in at the door."
      actions={
        <Link to="/admin/events/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-night px-5 text-[15px] font-semibold text-white hover:bg-cobalt">
          <Plus className="h-4 w-4" /> New event
        </Link>
      }
    >
      <Tabs
        label="Event status"
        items={[
          { id: 'upcoming' as const, label: 'Upcoming', count: vm.upcoming.length },
          { id: 'past' as const, label: 'Past', count: vm.past.length },
        ]}
        value={vm.tab}
        onChange={vm.setTab}
      />
      <div className="mt-6">
        {vm.isLoading ? (
          <Loading />
        ) : vm.visible.length === 0 ? (
          <Blank title="No events" />
        ) : (
          <RuledList>
            {vm.visible.map((s) => {
              const cap = s.event.capacity;
              const pct = cap ? Math.min(100, Math.round((s.ticketsSold / cap) * 100)) : 0;
              return (
                <li key={s.event.id}>
                  <Link to={`/admin/events/${s.event.id}`} className="group grid grid-cols-1 gap-3 py-5 sm:grid-cols-[1fr_14rem_8rem] sm:items-center sm:gap-6">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-coral">{s.event.dateLabel}</span>
                      <span className="mt-0.5 block font-display text-xl font-bold text-night group-hover:text-cobalt">{s.event.title}</span>
                      <span className="block truncate text-sm text-slate">{s.event.venue}</span>
                    </span>
                    <span className="text-sm text-slate">
                      <span className="flex justify-between tabular-nums">
                        <span>
                          {s.ticketsSold}
                          {cap ? ` / ${cap}` : ''} tickets
                        </span>
                        <span>{s.checkedIn} in</span>
                      </span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">
                        <span className="block h-full rounded-full bg-cobalt" style={{ width: `${cap ? pct : s.ticketsSold ? 100 : 0}%` }} />
                      </span>
                    </span>
                    <span className="font-display text-lg font-bold text-night tabular-nums sm:text-right">{formatPesoStrict(s.collected)}</span>
                  </Link>
                </li>
              );
            })}
          </RuledList>
        )}
      </div>
    </AdminPage>
  );
};
