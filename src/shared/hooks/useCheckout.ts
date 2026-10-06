import { useCallback, useState } from 'react';
import type { CheckoutSession, PaymentMethodId } from '../models/types';
import { confirmCheckout, createCheckout } from '../models/apiService';

export type CheckoutPhase = 'idle' | 'creating' | 'awaiting' | 'confirming' | 'paid' | 'failed';

/**
 * Reusable payment-state logic (stubbed gateway).
 * Composed by Join + Events ViewModels.
 */
export const useCheckout = () => {
  const [method, setMethod] = useState<PaymentMethodId>('gcash');
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [phase, setPhase] = useState<CheckoutPhase>('idle');

  const pay = useCallback(
    async (amount: number): Promise<CheckoutSession | null> => {
      try {
        setPhase('creating');
        const created = await createCheckout(amount, method);
        setSession(created);
        setPhase('confirming');
        // Real gateway: redirect to hosted checkout, then confirm via webhook.
        const confirmed = await confirmCheckout(created);
        setSession(confirmed);
        setPhase('paid');
        return confirmed;
      } catch {
        setPhase('failed');
        return null;
      }
    },
    [method],
  );

  const reset = useCallback(() => {
    setSession(null);
    setPhase('idle');
  }, []);

  return { method, setMethod, session, phase, pay, reset, isBusy: phase === 'creating' || phase === 'confirming' };
};

export type CheckoutApi = ReturnType<typeof useCheckout>;
