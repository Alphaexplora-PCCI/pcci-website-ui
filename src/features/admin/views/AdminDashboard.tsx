import { Link } from 'react-router';
import { useAdminDashboardViewModel } from '../viewModels/useAdminDashboardViewModel';
import { Content, DashboardSkeleton, Header, LinkBtn, Section, TextLink } from './adminUi';
import { Skel } from '../../../shared/components/Skeleton';

const shortDate = (iso: string | null) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) : 'TBC');

/** A group heading that tells the reader what the next block is for. */
const Group = ({ title, aside }: { title: string; aside?: React.ReactNode }) => (
  <div className="mb-3 flex items-baseline justify-between gap-3">
    <h2 className="text-[15px] text-adm-strong">{title}</h2>
    {aside}
  </div>
);

/**
 * Dashboard, read top to bottom:
 *   1. At a glance, four headline figures, money first and set apart.
 *   2. Needs your attention, today's work, next to the event calendar.
 */
export const AdminDashboard = () => {
  const vm = useAdminDashboardViewModel();
  const ne = vm.nextEvent;

  return (
    <>
      <Header
        title={vm.todayLabel}
        subtitle={vm.isLoading ? <Skel className="mt-1 h-4 w-[28rem] max-w-full" /> : vm.summary}
        actions={
          <>
            <LinkBtn to="/admin/content/news/new" variant="tertiary">
              Write an article
            </LinkBtn>
            <LinkBtn to="/admin/events/new">Post an event</LinkBtn>
          </>
        }
      />
      <Content>
        {vm.isLoading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-10">
            {/* 1 · At a glance */}
            <section aria-labelledby="glance">
              <h2 id="glance" className="sr-only">
                At a glance
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {vm.kpis.map((k, i) => (
                  <div
                    key={k.label}
                    className={`flex flex-col rounded-[6px] border px-4 py-4 sm:px-5 ${k.emphasis ? 'col-span-2 border-adm-strong bg-adm-strong text-adm-on-primary sm:col-span-3 xl:col-span-1' : 'border-adm-line bg-adm-panel'} ${i === vm.kpis.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}
                  >
                    <p className={`text-[13px] ${k.emphasis ? 'opacity-75' : 'text-adm-muted'}`}>{k.label}</p>
                    <p className={`adm-num mt-2 text-[28px] leading-none font-semibold tracking-[-0.02em] sm:text-[34px] ${k.emphasis ? '' : 'text-adm-strong'}`}>{k.value}</p>
                    <p className={`mt-2 text-[13px] ${k.emphasis ? 'opacity-75' : 'text-adm-muted'}`}>{k.note}</p>
                    {k.extra && (
                      <p className={`mt-3 border-t pt-2.5 text-[13px] font-medium ${k.emphasis ? 'border-current/20' : 'border-adm-line text-adm-warning-text'}`}>{k.extra}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* 2 · Needs your attention + calendar */}
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
              <div>
                <Group title="Needs your attention" />
                <Section title="Waiting for you" aside={<span className="adm-num text-[13px] text-adm-muted">{vm.attention.reduce((s, g) => s + g.total, 0)} items</span>}>
                  {vm.attention.length === 0 ? (
                    <p className="text-sm text-adm-muted">Nothing is waiting. Applications, invoices to issue and renewals will show up here.</p>
                  ) : (
                    <ul className="-my-2">
                      {vm.attention.map((g) => (
                        <li key={g.key} className="grid grid-cols-[2.75rem_1fr] gap-x-3 border-b border-adm-line-soft py-4 last:border-0 sm:grid-cols-[3rem_1fr_auto]">
                          <span className={`adm-num text-[26px] leading-none font-semibold ${g.tone === 'danger' ? 'text-adm-danger-text' : 'text-adm-strong'}`}>{g.total}</span>
                          <div className="min-w-0">
                            <p className="text-[15px] font-semibold text-adm-strong">{g.title}</p>
                            <p className="mt-1 text-[13px] leading-relaxed text-adm-muted">
                              {g.items.map((i, k) => (
                                <span key={i.id}>
                                  {k > 0 && '; '}
                                  <Link to={i.to} className="text-adm-text hover:underline">
                                    {i.label}
                                  </Link>
                                  <span className="whitespace-nowrap">, {i.detail}</span>
                                </span>
                              ))}
                              {g.more > 0 && `; and ${g.more} more`}
                            </p>
                          </div>
                          <div className="col-start-2 mt-2 sm:col-start-auto sm:mt-0 sm:self-center">
                            <TextLink to={g.to}>Open</TextLink>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
              </div>

              <div>
                <Group title="Calendar" />
                <div className="space-y-4">
                  <Section title="Next event" aside={ne ? <TextLink to={`/admin/events/${ne.event.id}`}>Attendees</TextLink> : undefined}>
                    {!ne ? (
                      <p className="text-sm text-adm-muted">No upcoming events on the website.</p>
                    ) : (
                      <div>
                        <p className="text-[13px] text-adm-muted">{ne.event.dateLabel}</p>
                        <p className="mt-1 text-[17px] leading-snug font-semibold text-adm-strong">{ne.event.title}</p>
                        <p className="mt-0.5 text-[13px] text-adm-muted">{[ne.event.timeLabel, ne.event.venue].filter(Boolean).join(', ')}</p>
                        <div className="mt-4 flex items-baseline justify-between text-[13px]">
                          <span>
                            <span className="adm-num text-[15px] font-semibold text-adm-strong">{ne.ticketsSold}</span>
                            <span className="text-adm-muted">{ne.event.capacity ? ` of ${ne.event.capacity}` : ''} tickets</span>
                          </span>
                          <span className="text-adm-muted">
                            <span className="adm-num font-semibold text-adm-strong">{ne.checkedIn}</span> checked in
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-adm-line">
                          <div className="h-full rounded-full bg-adm-strong" style={{ width: `${ne.event.capacity ? Math.min(100, (ne.ticketsSold / ne.event.capacity) * 100) : 100}%` }} />
                        </div>
                        <div className="mt-4 border-t border-adm-line-soft pt-3">
                          <TextLink to={`/admin/events/${ne.event.id}?tab=checkin`}>Open door check-in</TextLink>
                        </div>
                      </div>
                    )}
                  </Section>

                  <Section title="Coming up" aside={<TextLink to="/admin/events">All events</TextLink>}>
                    <ul className="-my-1.5 text-sm">
                      {vm.upcoming.map((e) => (
                        <li key={e.id} className="border-b border-adm-line-soft last:border-0">
                          <Link to={`/admin/events/${e.id}`} className="group grid grid-cols-[3.75rem_1fr] gap-2 py-2.5">
                            <span className="adm-num text-[13px] font-semibold text-adm-strong">{shortDate(e.date)}</span>
                            <span className="text-adm-text group-hover:underline">{e.title}</span>
                          </Link>
                        </li>
                      ))}
                      {vm.upcomingMore > 0 && <li className="py-2.5 text-[13px] text-adm-muted">and {vm.upcomingMore} more</li>}
                    </ul>
                  </Section>
                </div>
              </div>
            </div>
          </div>
        )}
      </Content>
    </>
  );
};
