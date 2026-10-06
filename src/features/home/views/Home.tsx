import { memo } from 'react';
import { useHomeViewModel } from '../viewModels/useHomeViewModel';
import { HeroSection } from './HeroSection';
import { QuickActions } from './QuickActions';
import { AboutSnapshot } from './AboutSnapshot';
import { PillarsSection } from './PillarsSection';
import { EventsTeaser } from './EventsTeaser';
import { SupportersSection } from './SupportersSection';
import { JoinCTA } from './JoinCTA';

/** Page container — composes sections only. Data comes from the ViewModel. */
export const Home = memo(() => {
  const vm = useHomeViewModel();
  return (
    <div className="relative flex w-full flex-col">
      <HeroSection siteConfig={vm.siteConfig} />
      <QuickActions actions={vm.quickActions} />
      <AboutSnapshot stats={vm.stats} />
      <PillarsSection pillars={vm.pillars} />
      <EventsTeaser upcoming={vm.upcoming} highlight={vm.highlight} />
      <SupportersSection supporters={vm.supporters} />
      <JoinCTA />
    </div>
  );
});

Home.displayName = 'Home';
