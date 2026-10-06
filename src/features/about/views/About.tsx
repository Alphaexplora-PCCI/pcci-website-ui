import { memo } from 'react';
import { useAboutViewModel } from '../viewModels/useAboutViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { AboutOverview } from './AboutOverview';
import { SealExplainer } from './SealExplainer';
import { PromiseSection } from './PromiseSection';
import { TimelineSection } from './TimelineSection';
import { BoardSection } from './BoardSection';

/** About page container. */
export const About = memo(() => {
  const vm = useAboutViewModel();
  return (
    <div className="relative w-full">
      <PageHeader
        crumb="About"
        eyebrow="About the chamber"
        title="Serving Marikina’s business community since 2013"
        intro="Who we are, what we stand for, and the people who lead the chapter."
      />
      <AboutOverview siteConfig={vm.siteConfig} />
      <SealExplainer parts={vm.sealParts} active={vm.activePart} onActive={vm.setActivePart} />
      <PromiseSection />
      <TimelineSection milestones={vm.milestones} />
      <BoardSection officers={vm.officers} isPlaceholder={vm.officersArePlaceholder} />
    </div>
  );
});
About.displayName = 'About';
