import { memo } from 'react';
import { useAffiliatesViewModel } from '../viewModels/useAffiliatesViewModel';
import { RegisterMasthead } from '../../../shared/components/RegisterMasthead';
import { RegisterRule } from '../../../shared/components/RegisterRule';
import { BenefitList } from '../../../shared/components/BenefitList';
import { CTAButton } from '../../../shared/components/CTAButton';
import { AffiliateGrid } from './AffiliateGrid';

/**
 * Affiliates & partners as "The Register": masthead with the figures, the
 * partners as business cards pinned to a wall (by type), then what
 * partnerships open up for members.
 */
export const Affiliates = memo(() => {
  const vm = useAffiliatesViewModel();
  return (
    <div className="relative w-full bg-paper">
      <RegisterMasthead
        crumb="Affiliates & partners"
        title="The chamber’s partners, on record."
        intro="Government offices, agencies, banks, schools and associations that work with PCCI New Marikina, and what each partnership means for members."
        stamp="PARTNERS ON RECORD"
        stats={[
          { label: vm.type === 'All' ? 'Partner institutions' : `${vm.type} partners`, value: vm.partnerCount },
          { label: 'Partner types', value: vm.typeCount },
          { label: 'Member benefits listed', value: vm.benefitCount },
        ]}
        actions={
          <>
            <CTAButton to="/contact" tone="navy">
              Partner with the chamber
            </CTAButton>
            <CTAButton to="/members" tone="outline" icon={false}>
              Members directory
            </CTAButton>
          </>
        }
      />

      <div className="container-page pb-24">
        <section aria-labelledby="partners-title" className="pt-14">
          <h2 id="partners-title" className="mb-6 font-display text-3xl leading-tight font-extrabold text-night sm:text-4xl">
            Partners on record
          </h2>
          <AffiliateGrid results={vm.results} types={vm.types} type={vm.type} onType={vm.setType} isLoading={vm.isLoading} isPlaceholder={vm.isPlaceholder} list={vm.list} />
        </section>

        <section aria-labelledby="linkages-title" className="pt-20">
          <h2 id="linkages-title" className="font-display text-3xl leading-tight font-extrabold text-night sm:text-4xl">
            What partnerships open up for members
          </h2>
          <p className="mt-2 max-w-2xl text-slate">The chamber is the bridge between Marikina businesses, government programs and the national PCCI network.</p>
          <RegisterRule className="mt-5" />
          <BenefitList only={['government', 'national', 'consultancy']} className="mt-2" />
        </section>

        <div className="pt-20">
          <RegisterRule />
          <div className="flex flex-col items-start justify-between gap-5 py-8 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-2xl font-extrabold text-night sm:text-3xl">Want to partner with the chamber?</p>
              <p className="mt-1 text-slate">Agencies, banks, schools and associations: tell us how you’d like to work with Marikina businesses.</p>
            </div>
            <CTAButton to="/contact" tone="navy">
              Contact the Secretariat
            </CTAButton>
          </div>
          <div className="border-t border-night/15" />
        </div>
      </div>
    </div>
  );
});
Affiliates.displayName = 'Affiliates';
