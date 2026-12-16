import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  deleteEvent,
  fetchAdminEventCounts,
  fetchAdminEventStats,
  fetchAdminEventsNumbered,
  fetchAllAdminEvents,
  publishEvent,
  type AdminEventStats,
  type AdminEventsNumberedPage,
  type EventAudienceFilter,
  type EventPhaseFilter,
  type EventSort,
} from '../../../shared/models/adminService';
import type { AdminEventSummary, ChamberEvent } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { notify, useAdminAction, useAdminData } from './adminStore';
import { audienceLabel, eventStage } from './eventStage';

/** The status menu: a stage, or every event that isn't archived. */
export const EVENT_STATUSES: { id: EventPhaseFilter; label: string; hint: string }[] = [
  { id: 'all', label: 'All statuses', hint: 'Every event except archived ones' },
  { id: 'upcoming', label: 'Upcoming', hint: 'Published and still to come' },
  { id: 'draft', label: 'Drafts', hint: 'Saved, not published yet' },
  { id: 'past', label: 'Completed', hint: 'Already held' },
  { id: 'cancelled', label: 'Cancelled', hint: 'Called off' },
  { id: 'archived', label: 'Archived', hint: 'Put away from the working lists' },
];

export const AUDIENCES: { id: EventAudienceFilter; label: string }[] = [
  { id: 'all', label: 'Everyone' },
  { id: 'public', label: 'Public' },
  { id: 'members', label: 'Members only' },
];

export const EVENT_SORTS: { id: EventSort; label: string }[] = [
  { id: 'date', label: 'Event date: soonest' },
  { id: 'date_desc', label: 'Event date: latest' },
  { id: 'name', label: 'Name A–Z' },
  { id: 'newest', label: 'Recently added' },
];

/** Cards per page: three or four rows of the grid. */
export const EVENTS_PAGE_SIZE = 12;

/** The order a status uses when none is chosen: soonest first for what's ahead, latest first for the rest. */
export const usualSort = (status: EventPhaseFilter): EventSort => (status === 'upcoming' || status === 'draft' ? 'date' : 'date_desc');

const NO_PAGE: AdminEventsNumberedPage & { key: string } = { key: '', items: [], page: 1, pageCount: 1, total: 0 };
const NO_STATS: AdminEventStats & { loaded: boolean } = { upcomingThisMonth: 0, happeningThisWeek: 0, completedThisMonth: 0, loaded: false };

const isStatus = (v: string | null): v is EventPhaseFilter => EVENT_STATUSES.some((t) => t.id === v);
const isAudience = (v: string | null): v is EventAudienceFilter => AUDIENCES.some((a) => a.id === v);
const isSort = (v: string | null): v is EventSort => EVENT_SORTS.some((o) => o.id === v);

/**
 * ViewModel for Admin › Events: three figures for this month and week, then
 * the events as cards, filtered by status and audience, searchable and
 * sortable, 12 per page. Status, audience, order and page live in the URL so
 * Back and reload return to the same view.
 */
export const useAdminEventsViewModel = () => {
  const [params, setParams] = useSearchParams();
  // `tab` is the older name of the status parameter; links to ?tab=draft still work.
  const statusParam = params.get('status') ?? params.get('tab');
  const whoParam = params.get('who');
  const status: EventPhaseFilter = isStatus(statusParam) ? statusParam : 'upcoming';
  const audience: EventAudienceFilter = isAudience(whoParam) ? whoParam : 'all';
  const sortParam = params.get('sort');
  const sort: EventSort = isSort(sortParam) ? sortParam : usualSort(status);
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);
  /** Everything in the URL; the defaults leave it clean. Any change but the page starts at page 1. */
  const setFilter = (next: { status?: EventPhaseFilter; who?: EventAudienceFilter; sort?: EventSort; page?: number }) => {
    const st = next.status ?? status;
    const w = next.who ?? audience;
    // A new status goes back to its usual order unless an order is chosen with it.
    const so = next.sort ?? (next.status && next.status !== status ? usualSort(st) : sort);
    const p = next.page ?? 1;
    setParams(
      { ...(st !== 'upcoming' ? { status: st } : {}), ...(w !== 'all' ? { who: w } : {}), ...(so !== usualSort(st) ? { sort: so } : {}), ...(p > 1 ? { page: String(p) } : {}) },
      { replace: true },
    );
  };

  const [query, setQueryState] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const setQuery = (v: string) => {
    setQueryState(v);
    if (page > 1) setFilter({ page: 1 });
  };
  const key = `${status}|${audience}|${q}|${sort}|${page}`;
  const list = useAdminData(
    (signal) => fetchAdminEventsNumbered(status, audience, q, page, sort === usualSort(status) ? null : sort, signal, EVENTS_PAGE_SIZE).then((r) => ({ ...r, key })),
    NO_PAGE,
    [status, audience, q, sort, page],
  );
  const data = list.data;
  /** The page on screen is still the previous one while the next loads. */
  const pageLoading = data.key !== key;
  // After a delete empties the last page, step back to the new last page.
  useEffect(() => {
    if (!pageLoading && data.items.length === 0 && page > 1 && data.pageCount < page) setFilter({ page: data.pageCount });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageLoading, data, page]);
  const { data: counts, isLoading: countsLoading } = useAdminData(
    (signal) => fetchAdminEventCounts(audience, q, signal),
    { all: 0, upcoming: 0, draft: 0, past: 0, cancelled: 0, archived: 0 } as Record<EventPhaseFilter, number>,
    [audience, q],
  );
  const stats = useAdminData((signal) => fetchAdminEventStats(signal).then((s) => ({ ...s, loaded: true })), NO_STATS, []);

  const { busy, run } = useAdminAction();
  const [toDelete, setToDelete] = useState<AdminEventSummary | null>(null);
  const remove = async () => {
    if (!toDelete) return;
    const ok = await run('delete', () => deleteEvent(toDelete.event.id), `Deleted “${toDelete.event.title}”.`);
    if (ok) setToDelete(null);
  };
  const publish = (e: ChamberEvent) =>
    run(`publish-${e.id}`, () => publishEvent(e.id), e.visibility === 'members' ? `“${e.title}” is now visible to members.` : `“${e.title}” is now on the website.`);

  /** Every event of the chosen status, audience and search, fetched only when the button is pressed. */
  const [exporting, setExporting] = useState(false);
  const exportCsv = async () => {
    setExporting(true);
    try {
      const rows = await fetchAllAdminEvents(status, audience, q);
      downloadCsv(
        `pcci-events-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Event', 'Status', 'Who can see', 'Date', 'Time', 'Venue', 'Capacity', 'Tickets / attending', 'Checked in', 'Collected (PHP)'],
        rows.map((s) => [
          s.event.title,
          eventStage(s.event).label,
          audienceLabel(s.event),
          s.event.date ?? s.event.dateLabel,
          s.event.timeLabel ?? '',
          s.event.venue,
          s.event.capacity ?? '',
          s.event.visibility === 'members' ? (s.rsvp?.attending ?? 0) : s.ticketsSold,
          s.checkedIn,
          s.event.visibility === 'members' ? '' : s.collected,
        ]),
      );
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setExporting(false);
    }
  };

  return {
    isLoading: list.isLoading && !data.key,
    pageLoading,
    page,
    pageCount: data.pageCount,
    total: data.total,
    setPage: (p: number) => setFilter({ page: p }),
    sort,
    setSort: (so: EventSort) => setFilter({ sort: so }),
    status,
    setStatus: (st: EventPhaseFilter) => setFilter({ status: st }),
    audience,
    setAudience: (w: EventAudienceFilter) => setFilter({ who: w }),
    query,
    setQuery,
    counts,
    countsLoading,
    stats: stats.data,
    visible: data.items,
    toDelete,
    setToDelete,
    remove,
    publish,
    busy,
    exporting,
    exportCsv,
  };
};
