import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { fetchEventCounts, fetchEventsPage } from '../../../shared/models/apiService';
import type { ChamberEvent } from '../../../shared/models/types';

export type EventsTab = 'upcoming' | 'past';

/**
 * ViewModel for the Events listing page. Only the open tab's events load,
 * a batch at a time as the visitor scrolls; the other tab shows just its count.
 */
export const useEventsViewModel = () => {
  const [tab, setTab] = useState<EventsTab>('upcoming');
  const list = useInfiniteList<ChamberEvent>((cursor, signal) => fetchEventsPage(tab, cursor, signal), [tab], { errorMessage: 'Could not load events.' });
  const { data: counts, isLoading: countsLoading } = useAsyncResource((signal) => fetchEventCounts(signal), { upcoming: 0, past: 0 });

  return {
    tab,
    setTab,
    counts: { ...counts, [tab]: list.total ?? counts[tab] },
    /** A tab's count is known once its own list or the counts request has answered. */
    countKnown: (t: EventsTab) => (t === tab ? !list.isLoading : !countsLoading),
    shown: list.items,
    isLoading: list.isLoading,
    error: list.error,
    more: list,
  };
};
