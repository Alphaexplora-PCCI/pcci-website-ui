import { useMemo } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchAffiliates, fetchAlbums, fetchArticles, fetchEvents, fetchMembers, fetchStats, getSiteConfig } from '../../../shared/models/apiService';
import type { Affiliate, Album, Article, ChamberEvent, Member, Stat } from '../../../shared/models/types';

export interface QuickAction {
  id: 'join' | 'events' | 'directory' | 'renew';
  title: string;
  body: string;
  to: string;
  cta: string;
}

export interface TitledPoint {
  title: string;
  body: string;
}

const ABOUT_POINTS: TitledPoint[] = [
  { title: 'Represent', body: 'A voice for MSMEs before the city government and national agencies.' },
  { title: 'Connect', body: 'Members meet buyers, suppliers and partners across the city.' },
  { title: 'Build capacity', body: 'Seminars and programmes with government and industry partners.' },
];

const JOIN_STEPS: TitledPoint[] = [
  { title: 'Apply online', body: 'Choose your tier and upload your DTI/SEC, Mayor’s Permit and BIR 2303.' },
  { title: 'Committee review', body: 'The Membership Committee checks your documents.' },
  { title: 'Pay your dues', body: 'Once approved, you receive a secure payment link.' },
  { title: 'Welcome aboard', body: 'Your profile goes live in the directory and your digital member ID unlocks.' },
];

/**
 * ViewModel for the Home page. Each section calls this hook for the slice
 * it needs; reads are cached in the Model layer, so data loads once.
 */
export const useHomeViewModel = () => {
  const siteConfig = getSiteConfig();
  const stats = useAsyncResource<Stat[]>(fetchStats, []);
  const events = useAsyncResource<ChamberEvent[]>(fetchEvents, []);
  const members = useAsyncResource<Member[]>(fetchMembers, []);
  const affiliates = useAsyncResource<Affiliate[]>(fetchAffiliates, []);
  const articles = useAsyncResource<Article[]>(fetchArticles, []);
  const albums = useAsyncResource<Album[]>(fetchAlbums, []);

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

  // The first three gallery photos (albums are ordered newest-first) for the "in person" section.
  const communityPhotos = useMemo(
    () =>
      albums.data
        .flatMap((a) => a.photos.filter((p) => p.src).map((p) => ({ src: p.src as string, caption: p.caption, album: a.title, date: a.date })))
        .slice(0, 3),
    [albums.data],
  );

  const quickActions: QuickAction[] = [
    { id: 'join', title: 'Apply for membership', body: 'Submit your application and documents online. Pay only after approval.', to: '/join', cta: 'Start application' },
    { id: 'events', title: 'Register for an event', body: 'Member rates apply automatically when you’re logged in.', to: '/events', cta: 'See upcoming events' },
    { id: 'directory', title: 'Find a member business', body: 'Search by industry, barangay or business type.', to: '/members', cta: 'Open the directory' },
    { id: 'renew', title: 'Renew your membership', body: 'Already a member? Log in and pay your annual dues online.', to: '/portal/membership', cta: 'Renew now' },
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
    communityPhotos,
    membersPhoto: communityPhotos[1] ?? communityPhotos[0] ?? null,
    aboutPoints: ABOUT_POINTS,
    joinSteps: JOIN_STEPS,
  };
};

export type HomeViewModel = ReturnType<typeof useHomeViewModel>;
