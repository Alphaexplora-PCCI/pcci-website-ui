import { memo } from 'react';
import { useAffiliatesViewModel } from '../viewModels/useAffiliatesViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { AffiliateGrid } from './AffiliateGrid';

/** Affiliates directory page container. */
export const Affiliates = memo(() => {
  const vm = useAffiliatesViewModel();
  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Affiliates"
        eyebrow="Affiliates directory"
        title="Organisations we work with"
        intro="Government agencies, industry associations, schools and civic groups that partner with the chamber."
        nextBg="var(--color-surface)"
      />
      <div className="container-page pb-24 pt-6">
        <AffiliateGrid results={vm.results} types={vm.types} type={vm.type} onType={vm.setType} isLoading={vm.isLoading} isPlaceholder={vm.isPlaceholder} />
      </div>
    </div>
  );
});
Affiliates.displayName = 'Affiliates';
