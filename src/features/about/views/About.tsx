import { memo } from 'react';
import { useAboutViewModel } from '../viewModels/useAboutViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { AboutOverview } from './AboutOverview';
import { MissionVision } from './MissionVision';
import { PillarsSection } from './PillarsSection';
import { LeadershipSection } from './LeadershipSection';
import { CommitteesSection } from './CommitteesSection';
import { SealExplainer } from './SealExplainer';
import { TimelineSection } from './TimelineSection';
import { SupportersSection } from './SupportersSection';

/** About page container. */
export const About = memo(() => {
  const vm = useAboutViewModel();
  return (
    <div className="relative w-full">
      <PageHeader
        crumb="About"
        eyebrow="About the chamber"
        title="Serving Marikina’s business community since 2013"
        intro="Our mission, vision and history, the people who lead the chapter, and the committees that run its programmes."
      >
        <div className="flex flex-wrap gap-2">
          {[
            ['#mv-title', 'Mission & vision'],
            ['#leadership', 'Board & officers'],
            ['#committees-title', 'Committees'],
          ].map(([href, label]) => (
            <a key={href} href={href} className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-white/85 ring-1 ring-white/20 hover:bg-white/10">
              {label}
            </a>
          ))}
        </div>
      </PageHeader>
      <AboutOverview siteConfig={vm.siteConfig} />
      <MissionVision statement={vm.statement} />
      <PillarsSection pillars={vm.pillars} />
      <LeadershipSection officers={vm.officerGroups.officers} directors={vm.officerGroups.directors} isPlaceholder={vm.officersArePlaceholder} />
      <CommitteesSection committees={vm.committees} />
      <SealExplainer parts={vm.sealParts} active={vm.activePart} onActive={vm.setActivePart} />
      <TimelineSection milestones={vm.milestones} />
      <SupportersSection supporters={vm.supporters} />
    </div>
  );
});
About.displayName = 'About';
