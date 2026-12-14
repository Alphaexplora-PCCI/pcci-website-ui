import { useCallback } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useDuesPayment } from '../../../shared/hooks/useDuesPayment';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchPaymentLink, fetchPaymentMethods } from '../../../shared/models/apiService';
import type { MemberAccount, MembershipTier, PaymentMethod } from '../../../shared/models/types';

/** ViewModel for the emailed payment link (approved applicants pay their first dues). */
export const usePaymentLinkViewModel = (token: string) => {
  const { account: sessionAccount, adopt } = useSession();
  const link = useAsyncResource<{ account: MemberAccount; tier: MembershipTier } | null>(() => fetchPaymentLink(token), null, 'Invalid link', [token]);
  const { data: methods } = useAsyncResource<PaymentMethod[]>(fetchPaymentMethods, []);
  // Paying from the link creates the portal login; sign the new member in.
  const onPaid = useCallback(
    (account: MemberAccount, newToken?: string) => {
      if (newToken) adopt(newToken, account);
    },
    [adopt],
  );
  const dues = useDuesPayment({ account: link.data?.account ?? null, tier: link.data?.tier ?? null, methods, mode: 'link', token, onPaid });
  return { link: link.data, isLoading: link.isLoading, invalid: !link.isLoading && !link.data && !dues.result, dues, isSignedIn: Boolean(sessionAccount) };
};
