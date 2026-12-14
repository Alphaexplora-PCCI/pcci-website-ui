import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { deleteEvent, duplicateEvent, fetchAdminEventCounts, fetchAdminEventsPage, publishEvent, type EventAudienceFilter } from '../../../shared/models/adminService';
import type { AdminEventSummary, ChamberEvent, EventPhase } from '../../../shared/models/types';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useAdminAction, useAdminData, useAdminList } from './adminStore';

export const EVENT_TABS: { id: EventPhase; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'draft', label: 'Drafts' },
  { id: 'past', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'archived', label: 'Archived' },
];

export const AUDIENCES: { id: EventAudienceFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'public', label: 'Public' },
  { id: 'members', label: 'Members only' },
];

const isPhase = (v: string | null): v is EventPhase => EVENT_TABS.some((t) => t.id === v);
const isAudience = (v: string | null): v is EventAudienceFilter => AUDIENCES.some((a) => a.id === v);

/**
 * ViewModel for Admin › Events (the organizer's "My events"): one tab at a
 * time (Upcoming, Drafts, Completed, Cancelled, Archived), filtered by who
 * can see the event, searchable. Tab and filter live in the URL so Back
 * returns to the same list.
 */
export const useAdminEventsViewModel = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab');
  const whoParam = params.get('who');
  const tab: EventPhase = isPhase(tabParam) ? tabParam : 'upcoming';
  const audience: EventAudienceFilter = isAudience(whoParam) ? whoParam : 'all';
  const setFilter = (next: { tab?: EventPhase; who?: EventAudienceFilter }) => {
    const t = next.tab ?? tab;
    const w = next.who ?? audience;
    setParams({ ...(t !== 'upcoming' ? { tab: t } : {}), ...(w !== 'all' ? { who: w } : {}) }, { replace: true });
  };

  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const list = useAdminList<AdminEventSummary>((cursor, signal) => fetchAdminEventsPage(tab, audience, q, cursor, signal), [tab, audience, q]);
  const { data: counts, isLoading: countsLoading } = useAdminData(
    (signal) => fetchAdminEventCounts(audience, q, signal),
    { upcoming: 0, draft: 0, past: 0, cancelled: 0, archived: 0 } as Record<EventPhase, number>,
    [audience, q],
  );
  const { busy, run } = useAdminAction();
  const [toDelete, setToDelete] = useState<AdminEventSummary | null>(null);

  const remove = async () => {
    if (!toDelete) return;
    const ok = await run('delete', () => deleteEvent(toDelete.event.id), `Deleted “${toDelete.event.title}”.`);
    if (ok) setToDelete(null);
  };
  const publish = (e: ChamberEvent) =>
    run(`publish-${e.id}`, () => publishEvent(e.id), e.visibility === 'members' ? `“${e.title}” is now visible to members.` : `“${e.title}” is now on the website.`);
  const duplicate = async (e: ChamberEvent) => {
    let copy: ChamberEvent | null = null;
    const ok = await run(`dup-${e.id}`, async () => {
      copy = await duplicateEvent(e.id);
    }, 'Copied as a draft. Set the new date, then publish.');
    if (ok && copy) navigate(`/admin/events/${(copy as ChamberEvent).id}?tab=settings`);
  };

  return {
    isLoading: list.isLoading,
    more: list,
    tab,
    setTab: (t: EventPhase) => setFilter({ tab: t }),
    audience,
    setAudience: (w: EventAudienceFilter) => setFilter({ who: w }),
    query,
    setQuery,
    counts,
    countsLoading,
    visible: list.items,
    toDelete,
    setToDelete,
    remove,
    publish,
    duplicate,
    busy,
  };
};
