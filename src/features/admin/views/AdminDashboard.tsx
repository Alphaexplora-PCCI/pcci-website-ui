import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useAdminDashboardViewModel } from '../viewModels/useAdminDashboardViewModel';
import { formatAgo, formatPesoStrict, pad2 } from '../../../shared/utils/format';
import { AdminPage, RuledList } from './adminUi';

const KIND_DOT: Record<string, string> = {
  application: 'bg-cobalt',
  payment: 'bg-jade',
  member: 'bg-gold-400',
  event: 'bg-coral',
  content: 'bg-slate',
};

/** Dashboard: what needs doing today, the chamber in figures, recent activity. */
export const AdminDashboard = () => {
  const vm = useAdminDashboardViewModel();
  const d = vm.data;
  const figures = [
    { label: 'Members in the directory', value: String(d.activeMembers) },
    { label: 'Upcoming events', value: String(d.upcomingEvents) },
    { label: 'Tickets sold (upcoming)', value: String(d.ticketsSold) },
    { label: 'Collected this month', value: formatPesoStrict(d.collectedThisMonth) },
  ];

  return (
    <AdminPage title={`${vm.greeting}.`} intro="Here’s what is waiting for the Secretariat.">
      <section aria-labelledby="todo-title">
        <h2 id="todo-title" className="sr-only">To do</h2>
        <RuledList>
          {vm.todo.map((t, i) => (
            <li key={t.label}>
              <Link to={t.to} className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-5 sm:grid-cols-[3.5rem_1fr_auto_auto] sm:gap-6">
                <span className="font-display text-lg font-bold text-slate/60 tabular-nums">{pad2(i + 1)}</span>
                <span className="min-w-0">
                  <span className="block font-display text-xl font-bold text-night group-hover:text-cobalt sm:text-2xl">{t.label}</span>
                  <span className="mt-0.5 block text-sm text-slate">{t.hint}</span>
                </span>
                <span className={`font-display text-4xl leading-none font-extrabold tabular-nums sm:text-5xl ${t.value > 0 ? 'text-coral' : 'text-line'}`}>{vm.isLoading ? '–' : t.value}</span>
                <ArrowRight className="hidden h-5 w-5 text-slate transition-transform group-hover:translate-x-1 group-hover:text-night sm:block" />
              </Link>
            </li>
          ))}
        </RuledList>
      </section>

      <section aria-label="The chamber in figures" className="mt-12 rounded-[28px] bg-night px-6 py-2 text-white sm:px-8">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {figures.map((f, i) => (
            <div key={f.label} className={`border-white/15 py-6 pr-3 ${i % 2 === 1 ? 'border-l pl-5' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-5' : ''}`}>
              <dd className="font-display text-3xl leading-none font-extrabold tabular-nums sm:text-4xl">{f.value}</dd>
              <dt className="mt-2 text-sm text-white/65">{f.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <section className="lg:col-span-7" aria-labelledby="activity-title">
          <h2 id="activity-title" className="font-display text-2xl font-bold text-night">Recent activity</h2>
          <RuledList className="mt-4">
            {d.activity.map((a) => (
              <li key={a.id} className="flex gap-3 py-3.5">
                <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${KIND_DOT[a.kind]}`} aria-hidden />
                <p className="min-w-0 flex-1 text-[15px] text-ink">{a.text}</p>
                <span className="shrink-0 text-sm whitespace-nowrap text-slate">{formatAgo(a.at)}</span>
              </li>
            ))}
          </RuledList>
        </section>

        <section className="lg:col-span-5" aria-labelledby="upcoming-title">
          <div className="flex items-baseline justify-between">
            <h2 id="upcoming-title" className="font-display text-2xl font-bold text-night">Next events</h2>
            <Link to="/admin/events" className="text-sm font-semibold text-cobalt hover:text-night">
              All events
            </Link>
          </div>
          <RuledList className="mt-4">
            {vm.upcoming.map((s) => {
              const cap = s.event.capacity;
              const pct = cap ? Math.min(100, Math.round((s.ticketsSold / cap) * 100)) : 0;
              return (
                <li key={s.event.id}>
                  <Link to={`/admin/events/${s.event.id}`} className="group block py-4">
                    <p className="text-sm font-semibold text-coral">{s.event.dateLabel}</p>
                    <p className="mt-0.5 font-display text-lg font-bold text-night group-hover:text-cobalt">{s.event.title}</p>
                    <div className="mt-2.5 flex items-center gap-3 text-sm text-slate">
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                        <span className="block h-full rounded-full bg-cobalt" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {s.ticketsSold}
                        {cap ? ` / ${cap}` : ''} tickets
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </RuledList>
        </section>
      </div>
    </AdminPage>
  );
};
