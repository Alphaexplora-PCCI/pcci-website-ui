import { useNavigate } from 'react-router';
import { AUDIENCES, EVENT_TABS, useAdminEventsViewModel } from '../viewModels/useAdminEventsViewModel';
import { formatPesoStrict } from '../../../shared/utils/format';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import type { AdminEventSummary } from '../../../shared/models/types';
import { Badge, Confirm, Content, EmptyState, Header, LinkBtn, Searchbar, Table, Tabs, Td, TextAction, Tooltip, Tr, TableSkeleton } from './adminUi';
import { AudienceBadge, StateBadge } from './eventLabels';

const HEAD = [
  'Event',
  { label: 'Who can see', className: 'hidden md:table-cell' },
  { label: 'Date', className: 'hidden lg:table-cell' },
  { label: 'Tickets / RSVPs', className: 'hidden sm:table-cell' },
  { label: 'Collected', className: 'hidden xl:table-cell text-right' },
  { label: 'Status', className: 'hidden md:table-cell' },
  { label: 'Actions', srOnly: true, className: 'hidden sm:table-cell' },
];

/** Tickets for public events, RSVPs for members-only events. */
const Turnout = ({ s }: { s: AdminEventSummary }) => {
  const cap = s.event.capacity;
  if (s.event.visibility === 'members') {
    return (
      <>
        {s.rsvp?.attending ?? 0} attending{cap ? ` / ${cap}` : ''}
        <span className="block text-[13px] text-adm-muted">
          {s.rsvp?.declined ?? 0} not attending · {s.checkedIn} checked in
        </span>
      </>
    );
  }
  return (
    <>
      {s.ticketsSold}
      {cap ? ` / ${cap}` : ''} tickets
      <span className="block text-[13px] text-adm-muted">{s.checkedIn} checked in</span>
    </>
  );
};

/**
 * Events, the organizer's list: one tab per stage, a filter for who can see
 * the event (public website or members only). Rows keep only Publish (drafts),
 * Edit and Delete; check-in, duplicate and the rest are on the event's page.
 */
export const AdminEvents = () => {
  const vm = useAdminEventsViewModel();
  const navigate = useNavigate();
  const empty: Record<string, string> = {
    upcoming: 'No upcoming events.',
    draft: 'No drafts. Events you save without publishing wait here.',
    past: 'No completed events yet.',
    cancelled: 'No cancelled events.',
    archived: 'Nothing archived.',
  };

  return (
    <>
      <Header
        title="Events"
        subtitle="Public events are listed on the website’s Events page. Members-only events are seen only by active members in the Member Portal, where they RSVP."
        actions={
          <LinkBtn to="new" size="L">
            New event
          </LinkBtn>
        }
      />
      <Content className="space-y-4">
        <Tabs label="Event stage" items={EVENT_TABS.map((t) => ({ ...t, count: vm.countsLoading ? null : vm.counts[t.id] }))} value={vm.tab} onChange={vm.setTab} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Searchbar value={vm.query} onChange={vm.setQuery} placeholder="Search by name or venue…" />
          <div role="group" aria-label="Who can see" className="flex items-center gap-1 text-[13px]">
            <span className="mr-2 text-adm-muted">Show</span>
            {AUDIENCES.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={vm.audience === a.id}
                onClick={() => vm.setAudience(a.id)}
                className={`h-8 rounded-[3px] px-3 transition-colors ${vm.audience === a.id ? 'bg-adm-strong text-adm-on-primary' : 'text-adm-text hover:bg-adm-subtle'}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
        {vm.isLoading ? (
          <TableSkeleton head={HEAD} label="Loading events" />
        ) : vm.visible.length === 0 ? (
          <EmptyState
            title={vm.query ? `No events match “${vm.query}”.` : (empty[vm.tab] ?? 'No events here.')}
            action={!vm.query && (vm.tab === 'upcoming' || vm.tab === 'draft') ? <LinkBtn to="new">New event</LinkBtn> : undefined}
          />
        ) : (
          <>
            <Table head={HEAD}>
              {vm.visible.map((s) => {
                const e = s.event;
                const canDelete = e.isDraft || (s.ticketsSold === 0 && !s.rsvp?.attending);
                return (
                  <Tr key={e.id} onClick={() => navigate(e.id)}>
                    <Td className="w-full max-w-0">
                      <span className="block truncate font-medium text-adm-strong">{e.title}</span>
                      <span className="block truncate text-[13px] text-adm-muted">
                        <span className="lg:hidden">{e.dateLabel.split(' · ')[0]} · </span>
                        {e.visibility === 'members' && <span className="md:hidden">Members only · </span>}
                        {e.venue}
                      </span>
                    </Td>
                    <Td className="hidden md:table-cell">
                      <AudienceBadge event={e} />
                    </Td>
                    <Td className="adm-num hidden lg:table-cell">{e.dateLabel.split(' · ')[0]}</Td>
                    <Td className="adm-num hidden sm:table-cell">
                      <Turnout s={s} />
                    </Td>
                    <Td className="adm-num hidden text-right xl:table-cell">{e.visibility === 'members' ? <span className="text-adm-faint">Free RSVP</span> : formatPesoStrict(s.collected)}</Td>
                    <Td className="hidden md:table-cell">
                      <span className="flex gap-3">
                        <StateBadge event={e} />
                        {e.isPlaceholder && <Badge tone="neutral">sample</Badge>}
                      </span>
                    </Td>
                    <Td stop className="hidden text-right sm:table-cell">
                      <div className="flex justify-end gap-4">
                        {e.isDraft && (
                          <Tooltip text={e.visibility === 'members' ? 'Publish this draft: active members can see it and RSVP.' : 'Publish this draft: it appears on the website’s Events page and registration opens.'}>
                            <TextAction label={`Publish ${e.title}`} tone="link" disabled={vm.busy === `publish-${e.id}`} onClick={() => void vm.publish(e)}>
                              Publish
                            </TextAction>
                          </Tooltip>
                        )}
                        {!e.archived && (
                          <Tooltip text="Change the event’s details, date, tickets or programme.">
                            <TextAction label={`Edit ${e.title}`} onClick={() => navigate(`${e.id}?tab=settings`)}>
                              Edit
                            </TextAction>
                          </Tooltip>
                        )}
                        {canDelete && (
                          <Tooltip text="Remove this event for good. Only possible while nobody holds a ticket or has RSVP’d.">
                            <TextAction label={`Delete ${e.title}`} tone="danger" onClick={() => vm.setToDelete(s)}>
                              Delete
                            </TextAction>
                          </Tooltip>
                        )}
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </Table>
            <LoadMoreSentinel list={vm.more} tone="admin" />
          </>
        )}
      </Content>
      <Confirm open={!!vm.toDelete} onClose={() => vm.setToDelete(null)} title="Delete this event?" confirmLabel="Delete" busy={vm.busy === 'delete'} onConfirm={() => void vm.remove()}>
        <strong>{vm.toDelete?.event.title}</strong> will be removed for good. This can’t be undone.
      </Confirm>
    </>
  );
};
