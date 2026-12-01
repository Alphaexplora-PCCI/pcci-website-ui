import { memo } from 'react';
import { Link } from 'react-router';
import { useJoinViewModel } from '../viewModels/useJoinViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { JoinIntro } from './JoinIntro';
import { MembershipForm } from './MembershipForm';

/** Membership application page container. */
export const Join = memo(() => {
  const vm = useJoinViewModel();
  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Apply for membership"
        eyebrow="Membership"
        title="Apply for membership"
        intro="Open to Marikina enterprises of every size and to professionals who support local business. Applications are reviewed first — you pay only once approved."
        nextBg="var(--color-surface)"
      >
        <p className="text-sm text-white/70">
          Already a member? <Link to="/login?next=/portal/membership" className="font-semibold text-gold-400 underline">Log in to renew</Link>
        </p>
      </PageHeader>
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 pb-24 pt-4 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <JoinIntro pillars={vm.pillars} documents={vm.requiredDocuments} />
        </div>
        <div className="order-1 lg:order-2 lg:col-span-7">
          <MembershipForm vm={vm} />
        </div>
      </div>
    </div>
  );
});
Join.displayName = 'Join';
