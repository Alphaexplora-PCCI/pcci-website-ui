import { lazy, memo } from 'react';
import { HeroSection } from './HeroSection';
import { QuickActions } from './QuickActions';
import { WhenVisible } from '../../../shared/components/WhenVisible';

/* Below-the-fold sections: their code loads only as the visitor scrolls near them. */
const FeaturedEvents = lazy(() => import('./FeaturedEvents').then((m) => ({ default: m.FeaturedEvents })));
const AboutSnapshot = lazy(() => import('./AboutSnapshot').then((m) => ({ default: m.AboutSnapshot })));
const CommunityPhotos = lazy(() => import('./CommunityPhotos').then((m) => ({ default: m.CommunityPhotos })));
const AffiliatesStrip = lazy(() => import('./AffiliatesStrip').then((m) => ({ default: m.AffiliatesStrip })));
const FeaturedMembers = lazy(() => import('./FeaturedMembers').then((m) => ({ default: m.FeaturedMembers })));
const LatestNews = lazy(() => import('./LatestNews').then((m) => ({ default: m.LatestNews })));
const JoinCTA = lazy(() => import('./JoinCTA').then((m) => ({ default: m.JoinCTA })));

/**
 * Page container, composes sections only (MVVM standard, rule 7).
 * Each section reads its own data from its own home ViewModel, so the
 * lower sections fetch nothing until the visitor scrolls near them.
 */
export const Home = memo(() => (
  <div className="relative flex w-full flex-col">
    <HeroSection />
    <QuickActions />
    <WhenVisible minHeight="640px">
      <FeaturedEvents />
    </WhenVisible>
    <WhenVisible minHeight="720px">
      <AboutSnapshot />
    </WhenVisible>
    <WhenVisible minHeight="560px">
      <FeaturedMembers />
    </WhenVisible>
    <WhenVisible minHeight="760px">
      <CommunityPhotos />
    </WhenVisible>
    <WhenVisible minHeight="180px">
      <AffiliatesStrip />
    </WhenVisible>
    <WhenVisible minHeight="760px">
      <LatestNews />
    </WhenVisible>
    <WhenVisible minHeight="820px">
      <JoinCTA />
    </WhenVisible>
  </div>
));
Home.displayName = 'Home';
