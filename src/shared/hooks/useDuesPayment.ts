import { useCallback, useState } from 'react';
import { useCheckout } from './useCheckout';
import { getBankAccount, getMembershipTiers, recordDuesPayment } from '../models/apiService';
import type { LineItem, MemberAccount, PaymentMethod, PaymentRecord } from '../models/types';

/**
 * Reusable dues-payment logic for new members (payment link after approval)
 * and renewals (from the Member Portal). Composed by Join + Portal ViewModels.
 */
export const useDuesPayment = (account: MemberAccount | null, methods: PaymentMethod[], onPaid?: (acc: MemberAccount) => void) => {
  const tier = getMembershipTiers().find((t) => t.id === account?.tierId) ?? null;
  const isRenewal = account?.status === 'ACTIVE' || account?.status === 'EXPIRED';
  const checkout = useCheckout(account ? { businessName: account.businessName } : undefined);
  const [result, setResult] = useState<PaymentRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const year = new Date().getFullYear() + (account?.status === 'ACTIVE' ? 1 : 0);
  const items: LineItem[] = tier ? [{ label: `${isRenewal ? 'Renewal' : 'Annual'} dues ${year} — ${tier.name}`, quantity: 1, unitPrice: tier.annualFee }] : [];

  const pay = useCallback(async () => {
    if (!account || !tier) return;
    setError(null);
    const payment = await checkout.pay({ description: items[0].label, items, payer: account.person });
    if (!payment) return;
    try {
      const updated = await recordDuesPayment(account.id, payment);
      setResult(payment);
      onPaid?.(updated);
    } catch {
      setError('We couldn’t record your payment. Please contact the Secretariat.');
    }
    // items derives from account + tier
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, tier, checkout, onPaid]);

  return { tier, isRenewal, items, checkout, methods, bankAccount: getBankAccount(), pay, result, error, reset: () => setResult(null) };
};

export type DuesPaymentApi = ReturnType<typeof useDuesPayment>;
