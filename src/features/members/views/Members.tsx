import { memo } from 'react';
import { useMembersViewModel } from '../viewModels/useMembersViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { DirectoryFilters } from './DirectoryFilters';
import { MemberIndex } from './MemberIndex';

/** Members directory page container. */
export const Members = memo(() => {
  const vm = useMembersViewModel();
  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Members"
        eyebrow="Members directory"
        title="Find a member business"
        intro="Browse PCCI New Marikina members by name, category or barangay — and support local enterprise."
        nextBg="var(--color-surface)"
      />
      <div className="container-page relative -mt-10 pb-24 sm:-mt-14">
        <DirectoryFilters
          query={vm.query}
          onQuery={vm.setQuery}
          categories={vm.categories}
          category={vm.category}
          onCategory={vm.setCategory}
          counts={vm.counts}
          resultCount={vm.results.length}
        />
        <div className="mt-6">
          <MemberIndex results={vm.results} isLoading={vm.isLoading} isPlaceholder={vm.isPlaceholder} onClear={vm.clear} />
        </div>
      </div>
    </div>
  );
});
Members.displayName = 'Members';
