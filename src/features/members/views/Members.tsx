import { memo } from 'react';
import { useMembersViewModel } from '../viewModels/useMembersViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { LedgerList } from '../../../shared/components/Ledger';
import { MemberRow } from '../../../shared/components/MemberRow';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { DirectoryFilters } from './DirectoryFilters';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { LedgerSkeleton } from '../../../shared/components/Skeleton';

/** Members directory page container. */
export const Members = memo(() => {
  const vm = useMembersViewModel();
  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Members directory"
        parents={[{ label: 'Directory' }]}
        title="Find a member business"
        intro="Search PCCI New Marikina members by industry, barangay or business type, and look for member-to-member perks."
        nextBg="var(--color-surface)"
      />
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 sm:px-8">
        <div className="relative -mt-10 sm:-mt-14">
          <DirectoryFilters
            query={vm.query}
            onQuery={vm.setQuery}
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
        </div>
        {vm.isPlaceholder && <Notice tone="sample" className="mt-5">Sample listings shown for layout. Approved members’ profiles will appear here automatically.</Notice>}

        {vm.isLoading ? (
          <LedgerSkeleton count={5} label="Loading members" className="mt-8" />
        ) : (
          vm.results.length > 0 && (
            <LedgerList className="mt-8">
              {vm.results.map((m, i) => (
                <MemberRow key={m.id} member={m} index={i + 1} delay={Math.min(i, 4) * 0.04} />
              ))}
            </LedgerList>
          )
        )}
        <LoadMoreSentinel list={vm.more} placeholder={<LedgerSkeleton count={2} label="Loading more members" />} />
        {!vm.isLoading && vm.results.length === 0 && (
          <EmptyState title="No businesses match your filters" body="Try a different industry, barangay or search term." action={<CTAButton tone="outline" onClick={vm.clear} icon={false}>Clear filters</CTAButton>} />
        )}

        <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[28px] bg-cobalt p-7 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="font-display text-2xl font-extrabold sm:text-3xl">Want your business listed here?</p>
            <p className="mt-1 text-white/80">Profiles are published once membership is approved and dues are paid.</p>
          </div>
          <CTAButton to="/join" tone="gold">Apply for membership</CTAButton>
        </div>
      </div>
    </div>
  );
});
Members.displayName = 'Members';
