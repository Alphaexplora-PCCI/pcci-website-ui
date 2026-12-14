import { useCallback, useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useRegistrantForm } from '../../../shared/hooks/useRegistrantForm';
import { useCheckout } from '../../../shared/hooks/useCheckout';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchEventBySlug, fetchPaymentMethods, isMemberEvent, registerForEvent, respondToEvent, type CheckoutInput, type EventLookup } from '../../../shared/models/apiService';
import { errorMessage } from '../../../shared/models/http';
import type { Attendee, EventRegistration, LineItem, MemberEventView, PaymentMethod } from '../../../shared/models/types';
import { isEmail } from '../../../shared/utils/validation';

export type RegistrationStep = 'tickets' | 'details' | 'payment' | 'done';

/**
 * ViewModel for an event detail page.
 * Public events: ticket quantity (group registration) → attendee details →
 * payment → QR e-tickets; member rates apply automatically for ACTIVE members.
 * Members-only events: visible to active members only, who RSVP Attending /
 * Not attending; anyone else is asked to log in.
 */
export const useEventDetailViewModel = (slug: string) => {
  const { account, isActiveMember, refresh } = useSession();
  // Reloads when someone logs in or out, so a members-only event opens right after login.
  const { data: lookup, isLoading, error: loadError } = useAsyncResource<EventLookup | null>((signal) => fetchEventBySlug(slug, signal), null, 'Could not load event.', [slug, account?.id ?? null]);
  const [answered, setAnswered] = useState<MemberEventView | null>(null);
  const loaded = lookup?.kind === 'event' ? lookup.event : null;
  // After an RSVP, show the event as returned by the API (venue revealed or hidden again).
  const event = answered && loaded && answered.id === loaded.id ? answered : loaded;
  const memberEvent = event && isMemberEvent(event) ? event : null;
  const membersOnlyGate = lookup?.kind === 'membersOnly' ? lookup : null;
  const { data: paymentMethods } = useAsyncResource<PaymentMethod[]>(fetchPaymentMethods, []);

  const form = useRegistrantForm(account?.person ?? null);
  const checkout = useCheckout();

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
  const isCancelled = Boolean(event?.cancelled);
  const isPaused = Boolean(event?.salesPaused) && !isCancelled;
  const canRegister = Boolean(event) && event?.visibility === 'public' && !isPast && !isSoldOut && !isCancelled && !isPaused;

  /* ── RSVP (members-only events) ── */
  const [rsvpBusy, setRsvpBusy] = useState<'attending' | 'declined' | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const respond = async (response: 'attending' | 'declined') => {
    if (!memberEvent) return;
    setRsvpBusy(response);
    setRsvpError(null);
    try {
      setAnswered(await respondToEvent(memberEvent.id, response));
      // The portal's tickets list changes too.
      void refresh();
    } catch (e) {
      setRsvpError(errorMessage(e, 'We couldn’t save your answer. Please try again.'));
    } finally {
      setRsvpBusy(null);
    }
  };

  const lineItems: LineItem[] = useMemo(
    () => (event ? [{ label: `${event.title}: ${rate} ticket`, quantity, unitPrice }] : []),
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

  /** Registers with the API; the payment (if any) is taken in the same call. */
  const register = (payment: CheckoutInput | null) => {
    const registrant = form.values;
    const attendees: Attendee[] = [{ name: `${registrant.firstName} ${registrant.lastName}`, email: registrant.email }, ...guests];
    return registerForEvent({ eventId: event!.id, registrant, attendees, rate, payment });
  };
  const done = (reg: EventRegistration) => {
    setRegistration(reg);
    setStep('done');
  };

  /** Free events: no payment step. */
  const finishFree = async () => {
    if (!event) return;
    setIsSubmitting(true);
    try {
      done(await register(null));
    } catch (e) {
      setError(errorMessage(e, 'We couldn’t complete your registration. Please try again.'));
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
    else await finishFree();
  };

  const submitPayment = async () => {
    if (!event) return;
    setError(null);
    const reg = await checkout.pay((input) => register(input));
    if (reg) done(reg);
  };

  return {
    event,
    memberEvent,
    membersOnlyGate,
    isLoading,
    notFound: !isLoading && !event && !membersOnlyGate,
    loadError,
    isCancelled,
    isPaused,
    rsvpBusy,
    rsvpError,
    respond,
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
    error: error ?? checkout.error,
    submitDetails,
    submitPayment,
  };
};

export type EventDetailViewModel = ReturnType<typeof useEventDetailViewModel>;
