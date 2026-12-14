import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useFeaturedMembersViewModel } from '../viewModels/useHomeViewModel';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { RiverCutImage } from '../../../shared/components/RiverCutImage';
import { Notice } from '../../../shared/components/Notice';
import { LedgerList } from '../../../shared/components/Ledger';
import { MemberRow } from '../../../shared/components/MemberRow';

/**
 * SUPPORT LOCAL, featured members as a numbered directory index (the same
 * typographic ledger as "What brings you to the chamber?"), beside a real
 * photo of members that stays in view on desktop.
 */
export const FeaturedMembers = () => {
  const { featuredMembers: members, membersPhoto } = useFeaturedMembersViewModel();

  return (
    <section className="relative bg-paper py-20 sm:py-28" aria-labelledby="featured-members-title">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="featured-members-title" title="Support local. Do business with members." />
          <Link to="/members" className="link-arrow shrink-0">
            Browse the directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {members.some((m) => m.isPlaceholder) && (
          <Notice tone="sample" className="mt-8">
            Sample listings shown for layout. Featured members will be selected by the Secretariat.
          </Notice>
        )}

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {membersPhoto && (
            <div className="lg:col-span-5">
              <figure className="lg:sticky lg:top-28">
                <RiverCutImage src={membersPhoto.src} alt={membersPhoto.caption} from={0.1} to={0.5} className="aspect-[4/3] w-full lg:aspect-[4/5]" objectPosition="50% 40%" />
                <figcaption className="mt-3 text-sm text-slate">{membersPhoto.caption}</figcaption>
              </figure>
            </div>
          )}

          <LedgerList className={membersPhoto ? 'lg:col-span-7' : 'lg:col-span-12'}>
            {members.map((m, i) => (
              <MemberRow key={m.id} member={m} index={i + 1} delay={(i % 3) * 0.05} />
            ))}
          </LedgerList>
        </div>
      </div>
    </section>
  );
};
