import { memo } from 'react';
import { useJoinViewModel } from '../viewModels/useJoinViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { JoinIntro } from './JoinIntro';
import { MembershipForm } from './MembershipForm';

/** Membership registration page container. */
export const Join = memo(() => {
  const vm = useJoinViewModel();
  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Become a member"
        eyebrow="Membership"
        title="Become a member"
        intro="Membership is open to business owners, executives and professionals in Marikina City. Registration takes about two minutes."
        nextBg="var(--color-surface)"
      />
      <div className="container-page grid gap-10 pb-24 pt-4 lg:grid-cols-12 lg:gap-14">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <JoinIntro pillars={vm.pillars} />
        </div>
        <div className="order-1 lg:order-2 lg:col-span-7">
          <div className="lg:sticky lg:top-28">
            <MembershipForm vm={vm} />
          </div>
        </div>
      </div>
    </div>
  );
});
Join.displayName = 'Join';
