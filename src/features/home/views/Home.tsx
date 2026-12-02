import { memo } from 'react';
import { useHomeViewModel } from '../viewModels/useHomeViewModel';
import { HeroSection } from './HeroSection';
import { StatsBar } from './StatsBar';
import { QuickActions } from './QuickActions';
import { FeaturedEvents } from './FeaturedEvents';
import { AboutSnapshot } from './AboutSnapshot';
import { FeaturedMembers } from './FeaturedMembers';
import { AffiliatesStrip } from './AffiliatesStrip';
import { LatestNews } from './LatestNews';
import { JoinCTA } from './JoinCTA';

/** Page container — composes sections only. Data comes from the ViewModel. */
export const Home = memo(() => {
  const vm = useHomeViewModel();
  return (
    <div className="relative flex w-full flex-col">
      <HeroSection siteConfig={vm.siteConfig} />
      <StatsBar stats={vm.stats} isPlaceholder={vm.statsArePlaceholder} />
      <QuickActions actions={vm.quickActions} />
      <FeaturedEvents events={vm.upcoming} isLoading={vm.isLoadingEvents} />
      <AboutSnapshot />
      <AffiliatesStrip affiliates={vm.affiliates} />
      <FeaturedMembers members={vm.featuredMembers} />
      <LatestNews articles={vm.latestNews} />
      <JoinCTA />
    </div>
  );
});
Home.displayName = 'Home';
