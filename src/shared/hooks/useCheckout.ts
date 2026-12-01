import { useCallback, useState } from 'react';
import type { BillingDetails, BillingField, LineItem, PaymentMethodId, PaymentRecord, RegistrantDetails } from '../models/types';
import { processPayment } from '../models/apiService';
import { emptyBilling, validateBilling, validateBillingField, validateUpload } from '../utils/validation';

export type CheckoutPhase = 'idle' | 'processing' | 'done' | 'failed';

/**
 * Reusable checkout logic: payment method, Official Receipt billing fields
 * (business name, address, TIN) and proof-of-payment for manual deposits.
 * Composed by Events, Join (payment link) and Portal ViewModels.
 */
export const useCheckout = (initialBilling?: Partial<BillingDetails>) => {
  const [method, setMethod] = useState<PaymentMethodId>('gcash');
  const [billing, setBilling] = useState<BillingDetails>({ ...emptyBilling(), ...initialBilling });
  const [billingErrors, setBillingErrors] = useState<Partial<Record<BillingField, string>>>({});
  const [proof, setProofState] = useState<File | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const [phase, setPhase] = useState<CheckoutPhase>('idle');
  const [payment, setPayment] = useState<PaymentRecord | null>(null);

  const setBillingField = useCallback((field: BillingField, value: string) => {
    setBilling((b) => ({ ...b, [field]: value }));
    setBillingErrors((e) => (e[field] ? { ...e, [field]: validateBillingField(field, value) } : e));
  }, []);

  const blurBillingField = useCallback(
    (field: BillingField) => setBillingErrors((e) => ({ ...e, [field]: validateBillingField(field, billing[field]) })),
    [billing],
  );

  const setProof = useCallback((file: File | null) => {
    setProofError(file ? (validateUpload(file) ?? null) : null);
    setProofState(file && !validateUpload(file) ? file : null);
  }, []);

  /** Validates billing (+ proof for manual) and charges. Returns the payment or null. */
  const pay = useCallback(
    async (req: { description: string; items: LineItem[]; payer: RegistrantDetails }): Promise<PaymentRecord | null> => {
      const errs = validateBilling(billing);
      setBillingErrors(errs);
      const needsProof = method === 'manual' && !proof;
      if (needsProof) setProofError('Upload your deposit slip or check photo.');
      if (Object.keys(errs).length || needsProof) return null;
      try {
        setPhase('processing');
        const rec = await processPayment({ ...req, method, billing, proof });
        setPayment(rec);
        setPhase('done');
        return rec;
      } catch {
        setPhase('failed');
        return null;
      }
    },
    [billing, method, proof],
  );

  const reset = useCallback(() => {
    setPayment(null);
    setPhase('idle');
    setProofState(null);
    setProofError(null);
  }, []);

  return {
    method,
    setMethod,
    billing,
    billingErrors,
    setBillingField,
    blurBillingField,
    setBilling,
    proof,
    proofError,
    setProof,
    phase,
    payment,
    pay,
    reset,
    isProcessing: phase === 'processing',
  };
};

export type CheckoutApi = ReturnType<typeof useCheckout>;
