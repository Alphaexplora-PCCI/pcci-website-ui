import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchAffiliates, fetchFeaturedMembers, fetchHomePhotos, fetchLatestArticles, fetchStats, fetchUpcomingEvents, getSiteConfig } from '../../../shared/models/apiService';
import type { Affiliate, Article, ChamberEvent, Member, Stat } from '../../../shared/models/types';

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

const QUICK_ACTIONS: QuickAction[] = [
  { id: 'join', title: 'Apply for membership', body: 'Submit your application and documents online. Pay only after approval.', to: '/join', cta: 'Start application' },
  { id: 'events', title: 'Register for an event', body: 'Member rates apply automatically when you’re logged in.', to: '/events', cta: 'See upcoming events' },
  { id: 'directory', title: 'Find a member business', body: 'Search by industry, barangay or business type.', to: '/members', cta: 'Open the directory' },
  { id: 'renew', title: 'Renew your membership', body: 'Already a member? Log in and pay your annual dues online.', to: '/portal/membership', cta: 'Renew now' },
];

/** How many items each home section shows (and fetches). */
const HOME = { events: 4, members: 4, news: 8 } as const;

/*
 * Home page ViewModels, one per section, so a section loads only its own
 * data, and (as the page wraps the lower sections in WhenVisible) only when
 * the visitor scrolls near it. Each asks the API for just the few items it
 * shows, not whole lists.
 */

/** Fixed text and figures: hero, quick actions, about snapshot, join steps. */
export const useHomeViewModel = () => {
  const stats = useAsyncResource<Stat[]>(() => fetchStats(), []);
  return {
    siteConfig: getSiteConfig(),
    stats: stats.data,
    statsArePlaceholder: stats.data.some((s) => s.isPlaceholder),
    quickActions: QUICK_ACTIONS,
    aboutPoints: ABOUT_POINTS,
    joinSteps: JOIN_STEPS,
  };
};

export interface HeroSlide {
  src: string;
  alt: string;
  caption: string;
  /** Where the faces are, so a narrow phone crop keeps them. */
  focus: string;
}

/** The hero's photos, crossfading one after another. */
const HERO_SLIDES: HeroSlide[] = [
  { src: '/images/community-fellowship.webp', alt: 'PCCI New Marikina members and partners giving a thumbs-up at a chamber gathering', caption: 'Members and partners at a chamber gathering', focus: '50% 78%' },
  { src: '/images/community-members.webp', alt: 'Chamber members and officers in a group photo', caption: 'Chamber members and officers', focus: '50% 72%' },
  { src: '/images/community-awards.webp', alt: 'Members recognised on stage at a business forum', caption: 'Members recognised on stage', focus: '45% 40%' },
];

/** Seconds each hero photo stays before the next fades in. */
export const HERO_SLIDE_SECONDS = 7;

/** Hero: the photos and the chamber's figures. */
export const useHeroViewModel = () => {
  const stats = useAsyncResource<Stat[]>(() => fetchStats(), []);
  return {
    slides: HERO_SLIDES,
    stats: stats.data,
    statsArePlaceholder: stats.data.some((s) => s.isPlaceholder),
  };
};

/** The next few events. */
export const useFeaturedEventsViewModel = () => {
  const events = useAsyncResource<ChamberEvent[]>((signal) => fetchUpcomingEvents(HOME.events, signal), []);
  return { upcoming: events.data, isLoadingEvents: events.isLoading };
};

/** Members featured by the Secretariat: one row of certificates, as in the directory. */
export const useFeaturedMembersViewModel = () => {
  const members = useAsyncResource<Member[]>((signal) => fetchFeaturedMembers(HOME.members, signal), []);
  return {
    featuredMembers: members.data,
    isLoading: members.isLoading,
    hasSamples: members.data.some((m) => m.isPlaceholder),
    /** How many certificates to hold space for while loading. */
    count: HOME.members,
  };
};

/**
 * "From the chamber", laid out like a news site's front block: a lead story,
 * two more beside it, and the latest headlines in a box. Published articles
 * come before samples.
 */
export const useLatestNewsViewModel = () => {
  // A few extra, so samples can step aside for real articles.
  const articles = useAsyncResource<Article[]>((signal) => fetchLatestArticles(HOME.news * 2, signal), []);
  const ordered = [...articles.data.filter((a) => !a.isPlaceholder), ...articles.data.filter((a) => a.isPlaceholder)].slice(0, HOME.news);
  const [lead = null, ...others] = ordered;
  const second = others.slice(0, 2);
  const shown = new Set([lead?.id, ...second.map((a) => a.id)]);
  const byDate = [...articles.data].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  // The box on the right: the newest headlines not already in the pictures (all of them when there are only a few).
  const more = byDate.filter((a) => !shown.has(a.id));
  return {
    lead,
    second,
    headlines: (more.length >= 3 ? more : byDate).slice(0, 5),
    isLoading: articles.isLoading,
    today: new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' }),
  };
};

/** Partner logos strip. */
export const useAffiliatesStripViewModel = () => {
  const affiliates = useAsyncResource<Affiliate[]>(() => fetchAffiliates(), []);
  return { affiliates: affiliates.data };
};

/** The first three gallery photos, for the "in person" section. */
export const useCommunityPhotosViewModel = () => {
  const photos = useAsyncResource(() => fetchHomePhotos(), []);
  return { communityPhotos: photos.data };
};

export type HomeViewModel = ReturnType<typeof useHomeViewModel>;
