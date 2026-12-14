import { useState } from 'react';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchMyPaymentsPage } from '../../../shared/models/apiService';
import type { PaymentRecord } from '../../../shared/models/types';

/**
 * ViewModel for Portal › Payments & receipts: the full history, a batch at a
 * time (the account itself only carries the latest few). The total paid is
 * worked out by the API across all payments.
 */
export const usePaymentsViewModel = () => {
  const { account } = useSession();
  const [totalPaid, setTotalPaid] = useState(0);
  const list = useInfiniteList<PaymentRecord>(
    async (cursor, signal) => {
      const page = await fetchMyPaymentsPage(cursor, signal);
      if (page.totalPaid !== null) setTotalPaid(page.totalPaid);
      return page;
    },
    // Reload after a new payment (the account refreshes with it).
    [account?.id, account?.payments[0]?.id, account?.payments[0]?.status],
    { errorMessage: 'Could not load your payments.' },
  );
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  return { payments: list.items, isLoading: list.isLoading, receipt, setReceipt, totalPaid, more: list };
};
