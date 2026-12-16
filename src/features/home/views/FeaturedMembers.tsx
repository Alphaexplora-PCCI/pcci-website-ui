import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useFeaturedMembersViewModel } from '../viewModels/useHomeViewModel';
import { Notice } from '../../../shared/components/Notice';
import { RegisterRule } from '../../../shared/components/RegisterRule';
import { CertificateGrid, CertificateSkeleton } from '../../../shared/components/MemberCertificates';

/**
 * SUPPORT LOCAL: a few featured members as the same membership certificates
 * the Members directory uses (logo, name, tagline, classification and the
 * "member since" stamp), one row on a desktop screen, with a way through to
 * the full register. A light cobalt band (mist) sets it apart from the
 * paper-coloured About section above and the community photos below.
 */
export const FeaturedMembers = () => {
  const vm = useFeaturedMembersViewModel();
  if (!vm.isLoading && vm.featuredMembers.length === 0) return null;

  return (
    <section className="relative bg-mist py-16 sm:py-20" aria-labelledby="featured-members-title">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 id="featured-members-title" className="font-display text-3xl leading-tight font-extrabold text-night sm:text-4xl">
              Support local. Do business with members.
            </h2>
            <p className="mt-2 text-slate">Verified, dues-paying Marikina businesses from the chamber’s register.</p>
          </div>
          <Link to="/members" className="link-arrow shrink-0">
            Browse the directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <RegisterRule className="mt-6 mb-8" />

        {vm.hasSamples && (
          <Notice tone="sample" className="mb-6">
            Sample listings shown for layout. Featured members will be selected by the Secretariat.
          </Notice>
        )}

        {vm.isLoading ? <CertificateSkeleton count={vm.count} label="Loading featured members" /> : <CertificateGrid members={vm.featuredMembers} swipe />}
      </div>
    </section>
  );
};
