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
        crumb="Affiliates & partners"
        parents={[{ label: 'Directory' }]}
        eyebrow="Affiliates & partners"
        title="Institutional partners of the chamber"
        intro="Government offices, agencies, banks, schools and associations that work with PCCI New Marikina — and what each partnership means for members."
        nextBg="var(--color-surface)"
      />
      <div className="container-page pb-24 pt-6">
        <AffiliateGrid results={vm.results} types={vm.types} type={vm.type} onType={vm.setType} isLoading={vm.isLoading} isPlaceholder={vm.isPlaceholder} />
      </div>
    </div>
  );
});
Affiliates.displayName = 'Affiliates';
