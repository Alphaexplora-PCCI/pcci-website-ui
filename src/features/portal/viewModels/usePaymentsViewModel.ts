import { useState } from 'react';
import { useSession } from '../../../shared/hooks/useSession';
import type { PaymentRecord } from '../../../shared/models/types';

/** ViewModel for Portal › Payments & receipts. */
export const usePaymentsViewModel = () => {
  const { account } = useSession();
  const payments = account?.payments ?? [];
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  const totalPaid = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.total, 0);
  return { payments, receipt, setReceipt, totalPaid };
};
