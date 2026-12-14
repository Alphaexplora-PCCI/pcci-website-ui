import { useCallback, useState } from 'react';
import { useCheckout } from './useCheckout';
import { payDues, payPaymentLink } from '../models/apiService';
import type { LineItem, MemberAccount, MembershipTier, PaymentMethod, PaymentRecord } from '../models/types';

interface Options {
  account: MemberAccount | null;
  tier: MembershipTier | null;
  methods: PaymentMethod[];
  /** 'link': first dues from the emailed link (also sets a password). 'portal': signed-in renewal. */
  mode: 'link' | 'portal';
  /** The emailed link's token (mode 'link'). */
  token?: string;
  onPaid?: (account: MemberAccount, token?: string) => void;
}

/**
 * Reusable dues-payment logic for new members (payment link after approval)
 * and renewals (from the Member Portal). Composed by Join + Portal ViewModels.
 * The API works out the amount and applies the membership.
 */
export const useDuesPayment = ({ account, tier, methods, mode, token, onPaid }: Options) => {
  const isRenewal = account?.status === 'ACTIVE' || account?.status === 'EXPIRED';
  const checkout = useCheckout();
  const [result, setResult] = useState<PaymentRecord | null>(null);

  // Paying from the emailed link also creates the Member Portal login.
  const needsPassword = mode === 'link';
  const [password, setPasswordState] = useState('');
  const [confirm, setConfirmState] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const setPassword = (v: string) => {
    setPasswordState(v);
    setPasswordError(null);
  };
  const setConfirm = (v: string) => {
    setConfirmState(v);
    setPasswordError(null);
  };

  const year = new Date().getFullYear() + (account?.status === 'ACTIVE' ? 1 : 0);
  const items: LineItem[] = tier ? [{ label: `${isRenewal ? 'Renewal' : 'Annual'} dues ${year}: ${tier.name}`, quantity: 1, unitPrice: tier.annualFee }] : [];

  const pay = useCallback(async () => {
    if (!account || !tier) return;
    if (needsPassword) {
      if (password.length < 8) return setPasswordError('Use at least 8 characters.');
      if (password !== confirm) return setPasswordError('The two passwords don’t match.');
    }
    const res = await checkout.pay(
      (input): Promise<{ payment: PaymentRecord; account: MemberAccount; token?: string }> =>
        mode === 'link' && token ? payPaymentLink(token, { ...input, password }) : payDues(input),
    );
    if (!res) return;
    setResult(res.payment);
    onPaid?.(res.account, res.token);
  }, [account, tier, needsPassword, password, confirm, checkout, mode, token, onPaid]);

  return {
    tier,
    isRenewal,
    items,
    checkout,
    methods,
    pay,
    result,
    error: checkout.error,
    reset: () => setResult(null),
    needsPassword,
    password,
    setPassword,
    confirm,
    setConfirm,
    passwordError,
  };
};

export type DuesPaymentApi = ReturnType<typeof useDuesPayment>;
