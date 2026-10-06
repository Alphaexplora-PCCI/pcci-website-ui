import { useCallback, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useRegistrantForm } from '../../../shared/hooks/useRegistrantForm';
import { useCheckout } from '../../../shared/hooks/useCheckout';
import { fetchMembershipPlan, fetchPaymentMethods, fetchPillars, submitMembershipApplication } from '../../../shared/models/apiService';
import type { MembershipApplication, MembershipPlan, PaymentMethod, Pillar } from '../../../shared/models/types';

export type JoinStep = 'details' | 'payment' | 'done';

const FALLBACK_PLAN: MembershipPlan = { id: 'regular', name: 'Regular Membership', annualDues: 0, isPlaceholderAmount: true };

/**
 * ViewModel for membership registration.
 * Asks ONLY for: First name, Last name, Contact number, Email.
 */
export const useJoinViewModel = () => {
  const { data: plan } = useAsyncResource<MembershipPlan>(fetchMembershipPlan, FALLBACK_PLAN);
  const { data: paymentMethods } = useAsyncResource<PaymentMethod[]>(fetchPaymentMethods, []);
  const { data: pillars } = useAsyncResource<Pillar[]>(fetchPillars, []);

  const form = useRegistrantForm();
  const checkout = useCheckout();
  const [step, setStep] = useState<JoinStep>('details');
  const [application, setApplication] = useState<MembershipApplication | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submitDetails = useCallback(() => {
    if (form.validateAll()) {
      setSubmitError(null);
      setStep('payment');
    }
  }, [form]);

  const submitPayment = useCallback(async () => {
    setSubmitError(null);
    const paid = await checkout.pay(plan.annualDues);
    if (!paid || paid.status !== 'paid') {
      setSubmitError('Payment didn’t go through. Try another method.');
      return;
    }
    setIsSubmitting(true);
    try {
      const app = await submitMembershipApplication(form.values, plan, paid);
      setApplication(app);
      setStep('done');
    } catch {
      setSubmitError('We couldn’t save your application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [checkout, form.values, plan]);

  const resetForm = form.reset;
  const resetCheckout = checkout.reset;
  const startOver = useCallback(() => {
    resetForm();
    resetCheckout();
    setApplication(null);
    setStep('details');
  }, [resetCheckout, resetForm]);

  const stepIndex = step === 'details' ? 0 : step === 'payment' ? 1 : 2;

  return {
    plan,
    paymentMethods,
    pillars,
    form,
    checkout,
    step,
    stepIndex,
    setStep,
    application,
    isSubmitting: isSubmitting || checkout.isBusy,
    submitError,
    submitDetails,
    submitPayment,
    startOver,
  };
};

export type JoinViewModel = ReturnType<typeof useJoinViewModel>;
