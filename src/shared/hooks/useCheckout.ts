import { useCallback, useState } from 'react';
import type { OnlinePaymentMethodId } from '../models/types';
import type { CheckoutInput } from '../models/apiService';
import { errorMessage } from '../models/http';

export type CheckoutPhase = 'idle' | 'processing' | 'done' | 'failed';

/**
 * Reusable checkout logic: the online payment method and the payment call.
 * Composed by Events, Join (payment link) and Portal ViewModels, which pass
 * the API call that actually takes the payment. No invoice details are taken
 * online: the Acknowledgement Receipt says how to get an OR.
 */
export const useCheckout = () => {
  const [method, setMethod] = useState<OnlinePaymentMethodId>('gcash');
  const [phase, setPhase] = useState<CheckoutPhase>('idle');
  const [error, setError] = useState<string | null>(null);

  /**
   * Runs `submit` (the API call that takes the payment). Returns its result,
   * or null when it failed (the API's message is in `error`).
   */
  const pay = useCallback(
    async <T,>(submit: (input: CheckoutInput) => Promise<T>): Promise<T | null> => {
      setError(null);
      setPhase('processing');
      try {
        const result = await submit({ method });
        setPhase('done');
        return result;
      } catch (e) {
        setError(errorMessage(e, 'The payment did not go through. Please try again.'));
        setPhase('failed');
        return null;
      }
    },
    [method],
  );

  const reset = useCallback(() => {
    setPhase('idle');
    setError(null);
  }, []);

  return { method, setMethod, phase, error, pay, reset, isProcessing: phase === 'processing' };
};

export type CheckoutApi = ReturnType<typeof useCheckout>;
