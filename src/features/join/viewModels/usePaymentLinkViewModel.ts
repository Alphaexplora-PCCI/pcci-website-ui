import { useCallback } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useDuesPayment } from '../../../shared/hooks/useDuesPayment';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchPaymentLink, fetchPaymentMethods } from '../../../shared/models/apiService';
import type { MemberAccount, MembershipTier, PaymentMethod } from '../../../shared/models/types';

/** ViewModel for the emailed payment link (approved applicants pay their first dues). */
export const usePaymentLinkViewModel = (token: string) => {
  const { account: sessionAccount, refresh } = useSession();
  const link = useAsyncResource<{ account: MemberAccount; tier: MembershipTier } | null>(() => fetchPaymentLink(token), null, 'Invalid link', [token]);
  const { data: methods } = useAsyncResource<PaymentMethod[]>(fetchPaymentMethods, []);
  const onPaid = useCallback(() => {
    if (sessionAccount) refresh();
  }, [sessionAccount, refresh]);
  const dues = useDuesPayment(link.data?.account ?? null, methods, onPaid);
  return { link: link.data, isLoading: link.isLoading, invalid: !link.isLoading && !link.data && !dues.result, dues, isSignedIn: Boolean(sessionAccount) };
};
