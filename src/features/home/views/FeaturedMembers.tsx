import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Member } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { MemberCard } from '../../../shared/components/MemberCard';
import { Reveal } from '../../../shared/components/Reveal';
import { Notice } from '../../../shared/components/Notice';

/** Highlighted member businesses. */
export const FeaturedMembers = ({ members }: { members: Member[] }) => (
  <section className="bg-white py-20 sm:py-24" aria-labelledby="featured-members-title">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading id="featured-members-title" eyebrow="Member businesses" title="Support local — do business with members" />
        <Link to="/members" className="link-arrow shrink-0">
          Browse the directory <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      {members.some((m) => m.isPlaceholder) && (
        <Notice tone="sample" className="mt-8">Sample listings shown for layout. Featured members will be selected by the Secretariat.</Notice>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m, i) => (
          <Reveal key={m.id} delay={(i % 3) * 0.05}>
            <MemberCard member={m} />
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
