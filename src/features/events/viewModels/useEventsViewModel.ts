import { useCallback, useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useRegistrantForm } from '../../../shared/hooks/useRegistrantForm';
import { useCheckout } from '../../../shared/hooks/useCheckout';
import { fetchEvents, fetchPaymentMethods, submitEventRegistration } from '../../../shared/models/apiService';
import type { ChamberEvent, CheckoutSession, EventRegistration, PaymentMethod } from '../../../shared/models/types';

export type RegistrationStep = 'details' | 'payment' | 'done';

/** ViewModel for Events: listing + the event registration (and payment) flow. */
export const useEventsViewModel = () => {
  const { data: events, isLoading, error } = useAsyncResource<ChamberEvent[]>(fetchEvents, [], 'Could not load events.');
  const { data: paymentMethods } = useAsyncResource<PaymentMethod[]>(fetchPaymentMethods, []);

  const upcoming = useMemo(() => events.filter((e) => e.status === 'upcoming'), [events]);
  const past = useMemo(() => events.filter((e) => e.status === 'past'), [events]);

  /* Registration flow state */
  const form = useRegistrantForm();
  const checkout = useCheckout();
  const resetCheckout = checkout.reset;
  const resetForm = form.reset;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [step, setStep] = useState<RegistrationStep>('details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registration, setRegistration] = useState<EventRegistration | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedEvent = useMemo(() => events.find((e) => e.id === selectedId) ?? null, [events, selectedId]);
  const isPaid = (selectedEvent?.fee ?? 0) > 0;

  const openRegistration = useCallback(
    (id: string) => {
      setSelectedId(id);
      setStep('details');
      setRegistration(null);
      setSubmitError(null);
      resetCheckout();
    },
    [resetCheckout],
  );

  const closeRegistration = useCallback(() => {
    setSelectedId(null);
    if (step === 'done') resetForm();
  }, [resetForm, step]);

  const finish = useCallback(
    async (paid: CheckoutSession | null) => {
      if (!selectedEvent) return;
      setIsSubmitting(true);
      try {
        const reg = await submitEventRegistration(selectedEvent.id, form.values, paid);
        setRegistration(reg);
        setStep('done');
      } catch {
        setSubmitError('We couldn’t save your registration. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [form.values, selectedEvent],
  );

  /** Step 1 → validate details, then either pay or submit directly (free events). */
  const submitDetails = useCallback(async () => {
    if (!form.validateAll()) return;
    if (isPaid) setStep('payment');
    else await finish(null);
  }, [finish, form, isPaid]);

  /** Step 2 → pay, then submit. */
  const submitPayment = useCallback(async () => {
    if (!selectedEvent) return;
    const paid = await checkout.pay(selectedEvent.fee);
    if (paid?.status === 'paid') await finish(paid);
    else setSubmitError('Payment didn’t go through. Try another method.');
  }, [checkout, finish, selectedEvent]);

  return {
    events,
    upcoming,
    past,
    isLoading,
    error,
    paymentMethods,
    // registration
    selectedEvent,
    isPaid,
    step,
    setStep,
    form,
    checkout,
    isSubmitting: isSubmitting || checkout.isBusy,
    registration,
    submitError,
    openRegistration,
    closeRegistration,
    submitDetails,
    submitPayment,
  };
};

export type EventsViewModel = ReturnType<typeof useEventsViewModel>;
