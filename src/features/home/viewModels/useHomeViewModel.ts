import { useMemo } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchAffiliates, fetchArticles, fetchEvents, fetchMembers, fetchStats, getSiteConfig } from '../../../shared/models/apiService';
import type { Affiliate, Article, ChamberEvent, Member, Stat } from '../../../shared/models/types';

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
  const stats = useAsyncResource<Stat[]>(fetchStats, []);
  const events = useAsyncResource<ChamberEvent[]>(fetchEvents, []);
  const members = useAsyncResource<Member[]>(fetchMembers, []);
  const affiliates = useAsyncResource<Affiliate[]>(fetchAffiliates, []);
  const articles = useAsyncResource<Article[]>(fetchArticles, []);

  const upcoming = useMemo(
    () => events.data.filter((e) => e.status === 'upcoming').sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '')),
    [events.data],
  );
  const featuredMembers = useMemo(() => members.data.filter((m) => m.featured).slice(0, 6), [members.data]);
  // Published articles first; samples only fill remaining slots.
  const latestNews = useMemo(
    () => [...articles.data.filter((a) => !a.isPlaceholder), ...articles.data.filter((a) => a.isPlaceholder)].slice(0, 3),
    [articles.data],
  );

  const quickActions: QuickAction[] = [
    { id: 'join', title: 'Apply for membership', body: 'Submit your application and documents online. Pay only after approval.', to: '/join', cta: 'Start application' },
    { id: 'events', title: 'Register for an event', body: 'Member rates apply automatically when you’re logged in.', to: '/events', cta: 'See upcoming events' },
    { id: 'directory', title: 'Find a member business', body: 'Search by industry, barangay or business type.', to: '/members', cta: 'Open the directory' },
  ];

  return {
    siteConfig,
    stats: stats.data,
    statsArePlaceholder: stats.data.some((s) => s.isPlaceholder),
    quickActions,
    upcoming,
    featuredMembers,
    affiliates: affiliates.data,
    latestNews,
    isLoadingEvents: events.isLoading,
  };
};

export type HomeViewModel = ReturnType<typeof useHomeViewModel>;
