import { useMemo } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchEvents, fetchPillars, fetchSupporters, getSiteConfig } from '../../../shared/models/apiService';
import type { ChamberEvent, Pillar, Supporter } from '../../../shared/models/types';

export interface QuickAction {
  id: 'join' | 'events' | 'directory';
  title: string;
  body: string;
  to: string;
  cta: string;
}

/** ViewModel for the Home page. */
export const useHomeViewModel = () => {
  const siteConfig = getSiteConfig();
  const pillars = useAsyncResource<Pillar[]>(fetchPillars, [], 'Could not load programmes.');
  const events = useAsyncResource<ChamberEvent[]>(fetchEvents, [], 'Could not load events.');
  const supporters = useAsyncResource<Supporter[]>(fetchSupporters, [], 'Could not load partners.');

  const upcoming = useMemo(() => events.data.filter((e) => e.status === 'upcoming').slice(0, 3), [events.data]);
  const highlight = useMemo(() => events.data.find((e) => e.status === 'past' && e.posterUrl) ?? null, [events.data]);

  const quickActions: QuickAction[] = [
    { id: 'join', title: 'Become a member', body: 'Register in about two minutes and settle annual dues online.', to: '/join', cta: 'Start registration' },
    { id: 'events', title: 'Register for an event', body: 'Seminars, general assemblies and networking nights.', to: '/events', cta: 'See upcoming events' },
    { id: 'directory', title: 'Find a member business', body: 'Search the directory by name, category or barangay.', to: '/members', cta: 'Open the directory' },
  ];

  const stats = [
    { value: siteConfig.founded, label: 'Year the chapter was founded', plain: true },
    { value: pillars.data.length || 4, label: 'Core programmes for members' },
    { value: supporters.data.length || 12, label: 'Partner brands at our last Business Leadership Night' },
  ];

  return {
    siteConfig,
    quickActions,
    stats,
    pillars: pillars.data,
    upcoming,
    highlight,
    supporters: supporters.data,
    isLoading: pillars.isLoading || events.isLoading,
    error: pillars.error ?? events.error ?? supporters.error,
  };
};

export type HomeViewModel = ReturnType<typeof useHomeViewModel>;
