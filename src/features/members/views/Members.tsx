import { memo } from 'react';
import { useMembersViewModel } from '../viewModels/useMembersViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { MemberCard } from '../../../shared/components/MemberCard';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { DirectoryFilters } from './DirectoryFilters';

/** Members directory page container. */
export const Members = memo(() => {
  const vm = useMembersViewModel();
  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Members directory"
        parents={[{ label: 'Directory' }]}
        eyebrow="Members directory"
        title="Find a member business"
        intro="Search PCCI New Marikina members by industry, barangay or business type — and look for member-to-member perks."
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
            resultCount={vm.results.length}
            activeFilters={vm.activeFilters}
            onClear={vm.clear}
          />
        </div>
        {vm.isPlaceholder && <Notice tone="sample" className="mt-5">Sample listings shown for layout. Approved members’ profiles will appear here automatically.</Notice>}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vm.isLoading
            ? Array.from({ length: 6 }, (_, i) => <div key={i} className="h-48 animate-pulse rounded-2xl bg-white" />)
            : vm.results.map((m) => <MemberCard key={m.id} member={m} />)}
        </div>
        {!vm.isLoading && vm.results.length === 0 && (
          <EmptyState title="No businesses match your filters" body="Try a different industry, barangay or search term." action={<CTAButton tone="outline" onClick={vm.clear} icon={false}>Clear filters</CTAButton>} />
        )}

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-navy-900 p-7 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-xl font-bold">Want your business listed here?</p>
            <p className="mt-1 text-white/70">Profiles are published once membership is approved and dues are paid.</p>
          </div>
          <CTAButton to="/join" tone="gold">Apply for membership</CTAButton>
        </div>
      </div>
    </div>
  );
});
Members.displayName = 'Members';
