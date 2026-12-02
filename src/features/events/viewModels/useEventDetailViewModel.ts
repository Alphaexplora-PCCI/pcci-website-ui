import { useCallback, useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useRegistrantForm } from '../../../shared/hooks/useRegistrantForm';
import { useCheckout } from '../../../shared/hooks/useCheckout';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchEventBySlug, fetchPaymentMethods, getBankAccount, registerForEvent } from '../../../shared/models/apiService';
import type { Attendee, ChamberEvent, EventRegistration, LineItem, PaymentMethod, PaymentRecord } from '../../../shared/models/types';
import { isEmail } from '../../../shared/utils/validation';

export type RegistrationStep = 'tickets' | 'details' | 'payment' | 'done';

/**
 * ViewModel for an event detail page and its registration flow:
 * ticket quantity (group registration) → attendee details → payment → QR e-tickets.
 * Member rates apply automatically for ACTIVE members.
 */
export const useEventDetailViewModel = (slug: string) => {
  const { account, isActiveMember } = useSession();
  const { data: event, isLoading } = useAsyncResource<ChamberEvent | null>(() => fetchEventBySlug(slug), null, 'Could not load event.', [slug]);
  const { data: paymentMethods } = useAsyncResource<PaymentMethod[]>(fetchPaymentMethods, []);
  const bankAccount = getBankAccount();

  const form = useRegistrantForm(account?.person ?? null);
  const checkout = useCheckout(account ? { businessName: account.businessName } : undefined);

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<RegistrationStep>('tickets');
  const [quantity, setQuantityState] = useState(1);
  const [guests, setGuests] = useState<Attendee[]>([]);
  const [guestErrors, setGuestErrors] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registration, setRegistration] = useState<EventRegistration | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rate: 'Member' | 'Guest' = isActiveMember ? 'Member' : 'Guest';
  const unitPrice = event ? (isActiveMember ? event.memberRate : event.guestRate) : 0;
  const maxQty = event?.allowGroup ? Math.max(1, Math.min(10, event.slotsRemaining ?? 10)) : 1;
  const total = unitPrice * quantity;
  const isSoldOut = event?.slotsRemaining === 0;
  const isPast = event?.status === 'past';
  const canRegister = Boolean(event) && !isPast && !isSoldOut;

  const lineItems: LineItem[] = useMemo(
    () => (event ? [{ label: `${event.title} — ${rate} ticket`, quantity, unitPrice }] : []),
    [event, rate, quantity, unitPrice],
  );

  const setQuantity = (n: number) => {
    const q = Math.max(1, Math.min(maxQty, n));
    setQuantityState(q);
    setGuests((g) => Array.from({ length: q - 1 }, (_, i) => g[i] ?? { name: '', email: '' }));
  };

  const setGuest = (i: number, field: keyof Attendee, value: string) => {
    setGuests((g) => g.map((x, idx) => (idx === i ? { ...x, [field]: value } : x)));
    setGuestErrors((e) => ({ ...e, [i]: '' }));
  };

  const openRegistration = useCallback(() => {
    setOpen(true);
    if (step === 'done') {
      setStep('tickets');
      setRegistration(null);
    }
  }, [step]);
  const close = useCallback(() => setOpen(false), []);

  const finish = async (payment: PaymentRecord | null) => {
    if (!event) return;
    setIsSubmitting(true);
    try {
      const registrant = form.values;
      const attendees: Attendee[] = [{ name: `${registrant.firstName} ${registrant.lastName}`, email: registrant.email }, ...guests];
      const reg = await registerForEvent({ event, registrant, attendees, rate, payment, accountId: account?.id ?? null });
      setRegistration(reg);
      setStep('done');
    } catch {
      setError('We couldn’t complete your registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDetails = async () => {
    const okRegistrant = form.validateAll();
    const gErr: Record<number, string> = {};
    guests.forEach((g, i) => {
      if (g.name.trim().length < 2) gErr[i] = 'Enter the attendee’s name.';
      else if (g.email && !isEmail(g.email)) gErr[i] = 'Check the email address.';
    });
    setGuestErrors(gErr);
    if (!okRegistrant || Object.keys(gErr).length) return;
    setError(null);
    if (total > 0) setStep('payment');
    else await finish(null);
  };

  const submitPayment = async () => {
    if (!event) return;
    setError(null);
    const payment = await checkout.pay({ description: `${event.title} — ${quantity} ticket${quantity > 1 ? 's' : ''}`, items: lineItems, payer: form.values });
    if (payment) await finish(payment);
  };

  return {
    event,
    isLoading,
    notFound: !isLoading && !event,
    account,
    isActiveMember,
    rate,
    unitPrice,
    total,
    maxQty,
    isSoldOut,
    isPast,
    canRegister,
    lineItems,
    paymentMethods,
    bankAccount,
    // registration flow
    open,
    openRegistration,
    close,
    step,
    setStep,
    quantity,
    setQuantity,
    guests,
    setGuest,
    guestErrors,
    form,
    checkout,
    isSubmitting: isSubmitting || checkout.isProcessing,
    registration,
    error,
    submitDetails,
    submitPayment,
  };
};

export type EventDetailViewModel = ReturnType<typeof useEventDetailViewModel>;
