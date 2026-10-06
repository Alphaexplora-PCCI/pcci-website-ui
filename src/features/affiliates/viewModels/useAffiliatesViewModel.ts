import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchAffiliates } from '../../../shared/models/apiService';
import type { Affiliate, AffiliateType } from '../../../shared/models/types';

export type AffiliateFilter = AffiliateType | 'All';

/** ViewModel for the Affiliates directory. */
export const useAffiliatesViewModel = () => {
  const { data: affiliates, isLoading, error } = useAsyncResource<Affiliate[]>(fetchAffiliates, [], 'Could not load affiliates.');
  const [type, setType] = useState<AffiliateFilter>('All');

  const types = useMemo<AffiliateFilter[]>(() => ['All', ...Array.from(new Set(affiliates.map((a) => a.type)))], [affiliates]);
  const results = useMemo(() => affiliates.filter((a) => type === 'All' || a.type === type), [affiliates, type]);

  return {
    affiliates,
    results,
    types,
    type,
    setType,
    isLoading,
    error,
    isPlaceholder: affiliates.some((a) => a.isPlaceholder),
  };
};
