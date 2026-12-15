import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { fetchAffiliatesPage, fetchContentCategories } from '../../../shared/models/apiService';
import type { Affiliate, AffiliateType } from '../../../shared/models/types';

export type AffiliateFilter = AffiliateType | 'All';

/**
 * ViewModel for the Affiliates directory: 10 partners at a time (more as the
 * visitor scrolls), filtered by type in the API. The types come from the
 * API too, since the Secretariat can add new ones.
 */
export const useAffiliatesViewModel = () => {
  const [type, setType] = useState<AffiliateFilter>('All');
  const list = useInfiniteList<Affiliate>((cursor, signal) => fetchAffiliatesPage(type === 'All' ? null : type, cursor, signal), [type], {
    errorMessage: 'Could not load affiliates.',
  });
  const { data: typeList, isLoading: typesLoading } = useAsyncResource<string[]>(() => fetchContentCategories('affiliates'), [], 'Could not load the partner types.');

  return {
    results: list.items,
    list,
    types: ['All', ...typeList] as AffiliateFilter[],
    type,
    setType,
    isLoading: list.isLoading,
    error: list.error,
    isPlaceholder: list.items.some((a) => a.isPlaceholder),
    /** Headline numbers (null while loading). Partners counts the open type. */
    partnerCount: list.isLoading ? null : (list.total ?? list.items.length),
    typeCount: typesLoading ? null : typeList.length,
    benefitCount: list.isLoading ? null : list.items.reduce((n, a) => n + a.memberBenefits.length, 0),
  };
};
