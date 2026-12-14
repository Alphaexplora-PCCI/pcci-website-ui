import { fetchMembershipTiers } from '../models/apiService';
import type { MembershipTier, TierId } from '../models/types';
import { useAsyncResource } from './useAsyncResource';

/** Membership tiers and fees from the API (loaded once, shared). For ViewModels. */
export const useMembershipTiers = () => {
  const { data: tiers, isLoading } = useAsyncResource<MembershipTier[]>(fetchMembershipTiers, [], 'Could not load membership tiers.');
  const tierById = (id: TierId | null | undefined) => tiers.find((t) => t.id === id) ?? null;
  return { tiers, tierById, isLoading };
};
