import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchEvents } from '../../../shared/models/apiService';
import type { ChamberEvent } from '../../../shared/models/types';

export type EventsTab = 'upcoming' | 'past';

/** ViewModel for the Events listing page. */
export const useEventsViewModel = () => {
  const { data: events, isLoading, error } = useAsyncResource<ChamberEvent[]>(fetchEvents, [], 'Could not load events.');
  const [tab, setTab] = useState<EventsTab>('upcoming');

  const upcoming = useMemo(
    () => events.filter((e) => e.status === 'upcoming').sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '')),
    [events],
  );
  const past = useMemo(() => events.filter((e) => e.status === 'past').sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')), [events]);

  return { tab, setTab, upcoming, past, shown: tab === 'upcoming' ? upcoming : past, isLoading, error };
};
