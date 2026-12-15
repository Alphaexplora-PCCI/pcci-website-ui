import { memo } from 'react';
import { useDirectoryExtrasViewModel, useMembersViewModel } from '../viewModels/useMembersViewModel';
import { RegisterMasthead } from '../../../shared/components/RegisterMasthead';
import { RegisterRule } from '../../../shared/components/RegisterRule';
import { BenefitList } from '../../../shared/components/BenefitList';
import { RiverCutImage } from '../../../shared/components/RiverCutImage';
import { NextEventBanner } from '../../../shared/components/NextEventBanner';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { DirectoryFilters } from './DirectoryFilters';
import { PartnerStrip } from './PartnerStrip';
import { RegisterEntry, RegisterHead, RegisterSkeleton } from './RegisterTable';

/**
 * Members directory as "The Register": a publication masthead with the
 * chamber's figures, the register of member businesses (numbered entries with
 * a member-since stamp), the next event, member benefits, partners.
 */
export const Members = memo(() => {
  const vm = useMembersViewModel();
  const extras = useDirectoryExtrasViewModel();
  return (
    <div className="relative w-full bg-paper">
      <RegisterMasthead
        crumb="Members directory"
        title="The Marikina business register."
        intro="Every member, verified and dues-paying, listed by the chamber since 2013."
        stamp="MEMBERS REGISTER"
        stats={[
          { label: 'Member businesses', value: vm.stats?.members ?? null },
          { label: 'Industries', value: vm.stats?.industries ?? null },
          { label: 'Barangays', value: vm.stats?.barangays ?? null },
          { label: 'Partner institutions', value: extras.partnerCount },
        ]}
        actions={
          <>
            <CTAButton to="/join" tone="navy">
              Become a member
            </CTAButton>
            <CTAButton to="/events" tone="outline" icon={false}>
              Upcoming events
            </CTAButton>
          </>
        }
      />

      <div className="container-page">
        <section aria-labelledby="directory-title" className="pt-14">
          <h2 id="directory-title" className="mb-6 font-display text-3xl leading-tight font-extrabold text-night sm:text-4xl">
            Search the register
          </h2>
          <DirectoryFilters
            query={vm.query}
            onQuery={vm.setQuery}
            sectors={vm.sectors}
            sector={vm.sector}
            onSector={vm.setSector}
            moreOpen={vm.moreOpen}
            onToggleMore={vm.toggleMore}
            moreFilters={vm.moreFilters}
            industries={vm.industries}
            industry={vm.industry}
            onIndustry={vm.setIndustry}
            barangays={vm.barangays}
            barangay={vm.barangay}
            onBarangay={vm.setBarangay}
            businessType={vm.businessType}
            onBusinessType={vm.setBusinessType}
            resultCount={vm.resultCount}
            isLoading={vm.isLoading}
            activeFilters={vm.activeFilters}
            onClear={vm.clear}
          />
          {vm.isPlaceholder && (
            <Notice tone="sample" className="mt-5">
              Sample listings shown for layout. Approved members’ profiles will appear here automatically.
            </Notice>
          )}

          <RegisterRule className="mt-6" />
          <RegisterHead />
          {vm.isLoading ? (
            <RegisterSkeleton count={6} label="Loading members" />
          ) : (
            vm.results.length > 0 && (
              <ol className="border-t border-night/15">
                {vm.results.map((m, i) => (
                  <RegisterEntry key={m.id} member={m} no={i + 1} />
                ))}
              </ol>
            )
          )}
          <LoadMoreSentinel list={vm.more} placeholder={<RegisterSkeleton count={3} label="Loading more members" />} />
          {!vm.isLoading && vm.error && vm.results.length === 0 && (
            <Notice tone="warning" className="mt-6">
              The directory could not be loaded right now ({vm.error}). Please refresh the page in a moment.
            </Notice>
          )}
          {!vm.isLoading && !vm.error && vm.results.length === 0 && (
            <EmptyState
              title="No entry matches that yet"
              body="Try another sector or barangay."
              action={
                <CTAButton tone="outline" onClick={vm.clear} icon={false}>
                  Clear filters
                </CTAButton>
              }
            />
          )}
        </section>

        {extras.nextEvent && (
          <div className="pt-16">
            <NextEventBanner event={extras.nextEvent} />
          </div>
        )}

        <section aria-labelledby="benefits-title" className="grid gap-10 pt-20 pb-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 id="benefits-title" className="font-display text-3xl leading-[1.05] font-extrabold text-night sm:text-5xl">
                What every member gets
              </h2>
              <RegisterRule className="mt-5" />
              <p className="mt-4 text-slate">The chamber’s core services and member benefits, all year round.</p>
              <RiverCutImage src="/images/community-seminar.webp" alt="Members at a chamber seminar" from={0.1} to={0.35} className="mt-8 hidden aspect-[4/5] w-full lg:block" />
            </div>
          </div>
          <BenefitList className="lg:col-span-8" />
        </section>
      </div>

      <PartnerStrip partners={extras.partners} />

      <div className="container-page pt-16 pb-24">
        <RegisterRule />
        <div className="flex flex-col items-start justify-between gap-5 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-2xl font-extrabold text-night sm:text-3xl">Apply to be entered in the register.</p>
            <p className="mt-1 text-slate">Profiles are published once membership is approved and dues are paid.</p>
          </div>
          <CTAButton to="/join" tone="navy">
            Apply for membership
          </CTAButton>
        </div>
        <div className="border-t border-night/15" />
      </div>
    </div>
  );
});
Members.displayName = 'Members';
