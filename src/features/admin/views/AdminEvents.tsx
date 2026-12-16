import { useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { CalendarCheck2, CalendarClock, CalendarDays, CalendarRange, Clock, Download, ExternalLink, MapPin, Pencil, Plus, ScanLine, Send, Settings2, Trash2, Users } from 'lucide-react';
import { AUDIENCES, EVENT_SORTS, EVENT_STATUSES, EVENTS_PAGE_SIZE, useAdminEventsViewModel } from '../viewModels/useAdminEventsViewModel';
import { eventStage } from '../viewModels/eventStage';
import { formatPesoStrict } from '../../../shared/utils/format';
import type { AdminEventSummary, ChamberEvent } from '../../../shared/models/types';
import { Btn, Confirm, Content, Header, LinkBtn } from './adminUi';
import { DropdownButton, SearchField, type MenuItem } from './dataTable';
import { CardGrid, CardImage, CardPager, CardPlaceholder, GridCard, GridEmpty, GridSkeleton, Meta, Pill, StatCard, StatRow, ToolbarCard } from './cardGrid';
import { PILL } from './pillColors';

/** Status pill colours, by stage. */
const STAGE_PILL: Record<string, string> = {
  Published: PILL.green,
  Draft: PILL.amber,
  Completed: PILL.blue,
  Cancelled: PILL.red,
  Archived: PILL.slate,
  'Registration paused': PILL.amber,
};

/** FREE / PAID for public events, MEMBERS for members-only RSVPs. */
const pricePill = (e: ChamberEvent) =>
  e.visibility === 'members' ? (
    <Pill className={PILL.member}>Members</Pill>
  ) : e.guestRate > 0 || e.memberRate > 0 ? (
    <Pill className={PILL.orange}>Paid</Pill>
  ) : (
    <Pill className={PILL.plain}>Free</Pill>
  );

/** "13:30" → "1:30 PM". */
const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
const timeOf = (e: ChamberEvent) => (e.startTime ? `${clock(e.startTime)}${e.endTime ? ` – ${clock(e.endTime)}` : ''}` : (e.timeLabel ?? null));

/**
 * Events as cards: three figures for this month and week, one toolbar (search,
 * status, who can see, order, export, add), then a grid of event cards with
 * their photo, status and price, details and turnout. Each card opens the
 * event; its "⋯" menu holds the rest.
 */
export const AdminEvents = () => {
  const vm = useAdminEventsViewModel();
  const navigate = useNavigate();
  const top = useRef<HTMLDivElement>(null);
  const goToPage = (p: number) => {
    vm.setPage(p);
    if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const empty: Record<string, string> = {
    all: 'No events yet.',
    upcoming: 'No upcoming events.',
    draft: 'No drafts. Events you save without publishing wait here.',
    past: 'No completed events yet.',
    cancelled: 'No cancelled events.',
    archived: 'Nothing archived.',
  };
  const statusLabel = EVENT_STATUSES.find((s) => s.id === vm.status)?.label;
  const sortLabel = EVENT_SORTS.find((s) => s.id === vm.sort)?.label;
  const audienceLabel = vm.audience === 'all' ? 'Everyone' : AUDIENCES.find((a) => a.id === vm.audience)?.label;

  const menu = (s: AdminEventSummary): MenuItem[] => {
    const e = s.event;
    const canDelete = e.isDraft || (s.ticketsSold === 0 && !s.rsvp?.attending);
    const items: MenuItem[] = [{ label: 'Manage event', icon: <Settings2 />, onClick: () => navigate(e.id), hint: 'Attendees, check-in and figures.' }];
    if (s.checkIn?.open) items.push({ label: 'Scan tickets', icon: <ScanLine />, onClick: () => navigate(`${e.id}?tab=checkin`), hint: 'Door check-in is open now.' });
    if (!e.archived) items.push({ label: 'Edit details', icon: <Pencil />, onClick: () => navigate(`${e.id}?tab=settings`), hint: 'Date, tickets, programme.' });
    if (e.isDraft) items.push({ label: 'Publish', icon: <Send />, onClick: () => void vm.publish(e), disabled: vm.busy === `publish-${e.id}`, hint: e.visibility === 'members' ? 'Active members can see it and RSVP.' : 'It appears on the Events page.' });
    if (!e.isDraft && e.visibility === 'public' && !e.archived) items.push({ label: 'View on website', icon: <ExternalLink />, to: `/events/${e.slug}`, external: true });
    if (canDelete) items.push({ label: 'Delete', icon: <Trash2 />, tone: 'danger', onClick: () => vm.setToDelete(s), hint: 'Only while nobody holds a ticket or has RSVP’d.' });
    return items;
  };

  return (
    <>
      <Header title="Events" subtitle="Public events are listed on the website’s Events page. Members-only events are seen only by active members in the Member Portal, where they RSVP." />
      <Content className="space-y-4">
        <div ref={top} className="scroll-mt-20" />

        <StatRow>
          <StatCard icon={<CalendarClock />} label="Upcoming this month" value={vm.stats.upcomingThisMonth} loading={!vm.stats.loaded} />
          <StatCard icon={<CalendarRange />} label="Happening this week" value={vm.stats.happeningThisWeek} loading={!vm.stats.loaded} accent />
          <StatCard icon={<CalendarCheck2 />} label="Completed this month" value={vm.stats.completedThisMonth} loading={!vm.stats.loaded} />
        </StatRow>

        <ToolbarCard>
          <SearchField className="min-w-[220px] flex-1 basis-[280px]" value={vm.query} onChange={vm.setQuery} placeholder="Search by title, venue or date…" />
          <DropdownButton
            label=""
            title="Status"
            value={statusLabel}
            items={EVENT_STATUSES.map((s) => ({
              label: `${s.label}${vm.countsLoading ? '' : ` (${vm.counts[s.id]})`}`,
              hint: s.hint,
              checked: s.id === vm.status,
              onClick: () => vm.setStatus(s.id),
            }))}
          />
          <DropdownButton
            label=""
            title="Who can see"
            icon={<Users />}
            value={audienceLabel}
            items={AUDIENCES.map((a) => ({
              label: a.label,
              hint: a.id === 'public' ? 'Listed on the website' : a.id === 'members' ? 'Seen in the Member Portal' : 'Public and members-only',
              checked: vm.audience === a.id,
              onClick: () => vm.setAudience(a.id),
            }))}
          />
          <DropdownButton label="" title="Sort by" value={sortLabel} items={EVENT_SORTS.map((s) => ({ label: s.label, checked: s.id === vm.sort, onClick: () => vm.setSort(s.id) }))} />
          <Btn variant="tertiary" className="rounded-lg!" startIcon={<Download className="h-4 w-4" />} onClick={() => void vm.exportCsv()} loading={vm.exporting} disabled={!vm.total}>
            Export
          </Btn>
          <LinkBtn to="new" className="rounded-lg!" startIcon={<Plus className="h-4 w-4" />}>
            Add new event
          </LinkBtn>
        </ToolbarCard>

        {vm.isLoading ? (
          <GridSkeleton label="Loading events" />
        ) : vm.visible.length === 0 && !vm.pageLoading ? (
          <GridEmpty
            icon={<CalendarDays />}
            title={vm.query ? `No events match “${vm.query}”.` : (empty[vm.status] ?? 'No events here.')}
            action={
              !vm.query && (vm.status === 'upcoming' || vm.status === 'draft' || vm.status === 'all') ? (
                <LinkBtn to="new" className="rounded-lg!" startIcon={<Plus className="h-4 w-4" />}>
                  Add new event
                </LinkBtn>
              ) : undefined
            }
          />
        ) : (
          <CardGrid busy={vm.pageLoading}>
            {vm.visible.map((s) => (
              <EventCard key={s.event.id} s={s} menu={menu(s)} />
            ))}
          </CardGrid>
        )}

        {!vm.isLoading && vm.total > 0 && (
          <CardPager page={vm.page} pageCount={vm.pageCount} total={vm.total} noun={['event', 'events']} onChange={goToPage} busy={vm.pageLoading} />
        )}
        <p className="sr-only">{EVENTS_PAGE_SIZE} events per page.</p>
      </Content>
      <Confirm open={!!vm.toDelete} onClose={() => vm.setToDelete(null)} title="Delete this event?" confirmLabel="Delete" busy={vm.busy === 'delete'} onConfirm={() => void vm.remove()}>
        <strong>{vm.toDelete?.event.title}</strong> will be removed for good. This can’t be undone.
      </Confirm>
    </>
  );
};

/** One event: photo (or a calendar mark), pills, details, and turnout at the foot. The whole card opens the event. */
const EventCard = ({ s, menu }: { s: AdminEventSummary; menu: MenuItem[] }) => {
  const e = s.event;
  const stage = eventStage(e);
  const time = timeOf(e);
  const members = e.visibility === 'members';
  const taken = members ? (s.rsvp?.attending ?? 0) : s.ticketsSold;
  const pct = e.capacity ? Math.min(100, Math.round((taken / e.capacity) * 100)) : null;
  const blurb = e.subtitle || e.description;
  return (
    <GridCard
      to={e.id}
      title={e.title}
      menu={menu}
      menuLabel={`More actions for ${e.title}`}
      media={
        e.photoUrl ? (
          <CardImage src={e.photoUrl} />
        ) : (
          <CardPlaceholder>
            <CalendarDays strokeWidth={1.5} aria-hidden />
          </CardPlaceholder>
        )
      }
      pills={
        <>
          <Pill className={STAGE_PILL[stage.label] ?? PILL.slate}>{stage.label}</Pill>
          {pricePill(e)}
          {e.isPlaceholder && <Pill className={PILL.plain}>Sample</Pill>}
        </>
      }
      meta={
        <>
          <Meta icon={<CalendarDays />}>{e.dateLabel.split(' · ')[0]}</Meta>
          {time && <Meta icon={<Clock />}>{time}</Meta>}
          {e.venue && <Meta icon={<MapPin />}>{e.venue}</Meta>}
          <Meta icon={<Users />} tone={members ? 'text-adm-primary-text' : ''}>
            {members ? 'Members only' : e.capacity ? `${e.capacity} slots` : 'Open to all'}
          </Meta>
        </>
      }
      blurb={blurb}
      progress={pct}
      footer={
        <>
          <span className="min-w-0">
            <span className="adm-num font-medium text-adm-strong">{taken}</span>
            {e.capacity ? ` / ${e.capacity}` : ''} {members ? 'attending' : 'tickets'} · {s.checkedIn} in
          </span>
          {s.checkIn?.open ? (
            <Link to={`${e.id}?tab=checkin`} className="relative z-10 inline-flex shrink-0 items-center gap-1 rounded-md bg-adm-success-soft px-2 py-1 font-medium text-adm-success-text hover:brightness-95">
              <ScanLine className="h-3.5 w-3.5" aria-hidden /> Scan
            </Link>
          ) : (
            <span className="adm-num shrink-0 font-medium text-adm-strong">{members ? <span className="font-normal text-adm-faint">Free RSVP</span> : formatPesoStrict(s.collected)}</span>
          )}
        </>
      }
    />
  );
};
