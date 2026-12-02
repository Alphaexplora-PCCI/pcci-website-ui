import { useCallback, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useDuesPayment } from '../../../shared/hooks/useDuesPayment';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchPaymentMethods } from '../../../shared/models/apiService';
import type { PaymentMethod } from '../../../shared/models/types';

/** ViewModel for Portal › Membership: status, renewal / first payment, certificate and e-ID. */
export const useMembershipViewModel = () => {
  const { account, refresh } = useSession();
  const { data: methods } = useAsyncResource<PaymentMethod[]>(fetchPaymentMethods, []);
  const onPaid = useCallback(() => refresh(), [refresh]);
  const dues = useDuesPayment(account, methods, onPaid);
  const [doc, setDoc] = useState<'certificate' | 'id' | null>(null);
  const [showPay, setShowPay] = useState(false);
  return { dues, doc, openDoc: setDoc, closeDoc: () => setDoc(null), showPay, setShowPay };
};
