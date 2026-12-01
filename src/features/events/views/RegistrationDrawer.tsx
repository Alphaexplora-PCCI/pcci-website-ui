import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useLenis } from 'lenis/react';
import { ArrowLeft, Check, CheckCircle2, Clock, Loader2, Minus, Plus, Printer, Receipt, X } from 'lucide-react';
import type { EventDetailViewModel } from '../viewModels/useEventDetailViewModel';
import { RegistrantFields } from '../../../shared/components/RegistrantFields';
import { CheckoutPanel, OrderSummary } from '../../../shared/components/CheckoutPanel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { TicketCard } from '../../../shared/components/TicketCard';
import { PrintSheet } from '../../../shared/components/PrintSheet';
import { ProvisionalReceipt } from '../../../shared/components/ProvisionalReceipt';
import { Notice } from '../../../shared/components/Notice';
import { useIsDesktop } from '../../../shared/hooks/useMediaQuery';
import { formatPeso, formatPesoStrict } from '../../../shared/utils/format';

const fade = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -16 },
  transition: { duration: 0.2 },
};

/** Side panel (desktop) / bottom sheet (mobile) for event registration and checkout. */
export const RegistrationDrawer = ({ vm }: { vm: EventDetailViewModel }) => {
  const isDesktop = useIsDesktop();
  const lenis = useLenis();
  const [printing, setPrinting] = useState<'tickets' | 'receipt' | null>(null);
  const ev = vm.event;
  const paid = vm.total > 0;
  const steps = paid ? ['Tickets', 'Details', 'Payment', 'E-tickets'] : ['Tickets', 'Details', 'E-tickets'];
  const stepIdx = { tickets: 0, details: 1, payment: 2, done: steps.length - 1 }[vm.step];
  const { close, open } = vm;

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !printing && close();
    window.addEventListener('keydown', onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, lenis, close, printing]);

  const pending = vm.registration?.payment?.status === 'PENDING_VERIFICATION';
  const busyIcon = vm.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined;

  return (
    <>
      <AnimatePresence>
        {vm.open && ev && (
          <motion.div key="reg" className="fixed inset-0 z-[80]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
            <motion.div className="absolute inset-0 bg-navy-950/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={vm.close} />
            <motion.aside
              role="dialog"
              aria-modal
              aria-labelledby="reg-title"
              data-lenis-prevent
              initial={isDesktop ? { x: '100%' } : { y: '100%' }}
              animate={isDesktop ? { x: 0 } : { y: 0 }}
              exit={isDesktop ? { x: '100%' } : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 36 }}
              className="absolute bottom-0 right-0 flex max-h-[94svh] w-full flex-col overflow-hidden rounded-t-2xl bg-white lg:top-0 lg:max-h-none lg:w-[560px] lg:rounded-none"
            >
              <div className="border-b border-line px-6 pb-5 pt-4 sm:px-8 lg:pt-6">
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line lg:hidden" />
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-royal-600">Event registration · {vm.rate} rate</p>
                    <h2 id="reg-title" className="mt-1 text-xl font-bold leading-snug text-navy-900">{ev.title}</h2>
                    <p className="mt-1 text-sm text-slate">{ev.dateLabel}{ev.timeLabel ? ` · ${ev.timeLabel}` : ''}</p>
                  </div>
                  <button type="button" onClick={vm.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line text-navy-900 hover:bg-surface" aria-label="Close">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <ol className="mt-5 flex items-center gap-2" aria-label="Progress">
                  {steps.map((s, i) => (
                    <li key={s} className="flex flex-1 items-center gap-2">
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${i < stepIdx ? 'bg-green-700 text-white' : i === stepIdx ? 'bg-navy-900 text-white' : 'bg-surface text-slate'}`}>
                        {i < stepIdx ? <Check className="h-3.5 w-3.5" /> : i + 1}
                      </span>
                      <span className={`hidden text-xs font-semibold sm:inline ${i <= stepIdx ? 'text-ink' : 'text-slate'}`}>{s}</span>
                      {i < steps.length - 1 && <span className={`h-px flex-1 ${i < stepIdx ? 'bg-green-700' : 'bg-line'}`} />}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex-1 overflow-y-auto px-6 pb-safe pt-6 sm:px-8">
                <AnimatePresence mode="wait">
                  {vm.step === 'tickets' && (
                    <motion.div key="tickets" {...fade} className="pb-6">
                      <div className="flex items-center justify-between gap-4 rounded-xl border border-line p-5">
                        <div>
                          <p className="font-semibold text-ink">{vm.rate} ticket</p>
                          <p className="text-sm text-slate">{formatPeso(vm.unitPrice)} each</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button type="button" onClick={() => vm.setQuantity(vm.quantity - 1)} disabled={vm.quantity <= 1} className="grid h-10 w-10 place-items-center rounded-lg border border-line disabled:opacity-40" aria-label="Fewer tickets">
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-6 text-center text-lg font-bold" aria-live="polite">{vm.quantity}</span>
                          <button type="button" onClick={() => vm.setQuantity(vm.quantity + 1)} disabled={vm.quantity >= vm.maxQty} className="grid h-10 w-10 place-items-center rounded-lg border border-line disabled:opacity-40" aria-label="More tickets">
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      {ev.allowGroup ? (
                        <p className="mt-2 text-xs text-slate">Registering for your company? Add up to {vm.maxQty} attendees in one registration.</p>
                      ) : (
                        <p className="mt-2 text-xs text-slate">One registration per person for this event.</p>
                      )}
                      {!vm.isActiveMember && (
                        <Notice className="mt-5">
                          {vm.account ? (
                            'Member rates apply once your membership is active.'
                          ) : (
                            <>
                              PCCI New Marikina member? <Link to={`/login?next=/events/${ev.slug}`} className="font-semibold text-royal-600 underline">Log in</Link> for the member rate ({formatPeso(ev.memberRate)}).
                            </>
                          )}
                        </Notice>
                      )}
                      <div className="mt-5 flex items-center justify-between rounded-xl bg-surface px-5 py-4">
                        <span className="text-sm font-semibold text-ink">Total</span>
                        <span className="text-xl font-extrabold text-navy-900">{vm.total === 0 ? 'Free' : formatPesoStrict(vm.total)}</span>
                      </div>
                      <div className="mt-6">
                        <CTAButton tone="navy" size="lg" fullWidth onClick={() => vm.setStep('details')}>Continue</CTAButton>
                      </div>
                    </motion.div>
                  )}

                  {vm.step === 'details' && (
                    <motion.form
                      key="details"
                      {...fade}
                      noValidate
                      className="pb-6"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void vm.submitDetails();
                      }}
                    >
                      <button type="button" onClick={() => vm.setStep('tickets')} className="mb-4 flex items-center gap-1 text-sm font-semibold text-royal-600">
                        <ArrowLeft className="h-4 w-4" /> Back to tickets
                      </button>
                      <h3 className="font-bold text-navy-900">Your details{vm.quantity > 1 ? ' (attendee 1)' : ''}</h3>
                      <p className="mb-4 text-sm text-slate">The e-ticket and confirmation will be sent to this email.</p>
                      <RegistrantFields form={vm.form} idPrefix="ev" />
                      {vm.guests.length > 0 && (
                        <div className="mt-8">
                          <h3 className="font-bold text-navy-900">Other attendees</h3>
                          <p className="mb-4 text-sm text-slate">Each attendee gets their own QR e-ticket.</p>
                          <div className="space-y-4">
                            {vm.guests.map((g, i) => (
                              <fieldset key={i} className="rounded-xl border border-line p-4">
                                <legend className="px-1 text-sm font-semibold text-ink">Attendee {i + 2}</legend>
                                <div className="grid gap-3 sm:grid-cols-2">
                                  <input value={g.name} onChange={(e) => vm.setGuest(i, 'name', e.target.value)} placeholder="Full name" aria-label={`Attendee ${i + 2} name`} aria-invalid={vm.guestErrors[i] ? true : undefined} className="field-input" />
                                  <input type="email" value={g.email} onChange={(e) => vm.setGuest(i, 'email', e.target.value)} placeholder="Email (optional)" aria-label={`Attendee ${i + 2} email`} className="field-input" />
                                </div>
                                {vm.guestErrors[i] && <p className="mt-1.5 text-sm font-medium text-maroon-700">{vm.guestErrors[i]}</p>}
                              </fieldset>
                            ))}
                          </div>
                        </div>
                      )}
                      {vm.error && <p className="mt-4 text-sm font-semibold text-maroon-700">{vm.error}</p>}
                      <div className="mt-7">
                        <CTAButton type="submit" tone="navy" size="lg" fullWidth disabled={vm.isSubmitting} icon={busyIcon}>
                          {paid ? `Continue to payment · ${formatPesoStrict(vm.total)}` : 'Complete registration'}
                        </CTAButton>
                      </div>
                    </motion.form>
                  )}

                  {vm.step === 'payment' && (
                    <motion.div key="payment" {...fade} className="pb-6">
                      <button type="button" onClick={() => vm.setStep('details')} className="mb-5 flex items-center gap-1 text-sm font-semibold text-royal-600">
                        <ArrowLeft className="h-4 w-4" /> Back to details
                      </button>
                      <CheckoutPanel checkout={vm.checkout} items={vm.lineItems} methods={vm.paymentMethods} bankAccount={vm.bankAccount} />
                      {vm.error && <p className="mt-4 text-sm font-semibold text-maroon-700">{vm.error}</p>}
                      <div className="mt-6">
                        <CTAButton tone="gold" size="lg" fullWidth onClick={() => void vm.submitPayment()} disabled={vm.isSubmitting} icon={busyIcon}>
                          {vm.isSubmitting ? 'Processing…' : vm.checkout.method === 'manual' ? 'Submit proof of payment' : `Pay ${formatPesoStrict(vm.total)}`}
                        </CTAButton>
                      </div>
                    </motion.div>
                  )}

                  {vm.step === 'done' && vm.registration && (
                    <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 pb-8">
                      {pending ? (
                        <Notice tone="sample">
                          <p className="flex items-center gap-2 font-semibold"><Clock className="h-4 w-4" /> Registration received — payment pending verification</p>
                          <p className="mt-1 text-slate">Your QR e-tickets will be released and emailed once the Treasurer verifies your deposit.</p>
                        </Notice>
                      ) : (
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="h-9 w-9 shrink-0 text-green-700" />
                          <div>
                            <p className="text-xl font-bold text-navy-900">You’re registered, {vm.form.values.firstName}.</p>
                            <p className="text-[15px] text-slate">Your QR e-tickets have been sent to {vm.form.values.email}. Show them at the entrance for contactless check-in.</p>
                          </div>
                        </div>
                      )}
                      <p className="text-sm text-slate">Reference no. <span className="font-semibold text-ink">{vm.registration.reference}</span></p>
                      <div className="space-y-3">
                        {vm.registration.tickets.map((t) => (
                          <TicketCard key={t.id} ticket={t} event={ev} compact />
                        ))}
                      </div>
                      {vm.registration.payment && <OrderSummary items={vm.registration.payment.items} title="Payment" />}
                      <div className="grid gap-2 sm:grid-cols-2">
                        {!pending && (
                          <CTAButton tone="navy" onClick={() => setPrinting('tickets')} icon={<Printer className="h-4 w-4" />}>Print e-tickets</CTAButton>
                        )}
                        {vm.registration.payment && (
                          <CTAButton tone="outline" onClick={() => setPrinting('receipt')} icon={<Receipt className="h-4 w-4" />}>Provisional receipt</CTAButton>
                        )}
                      </div>
                      {vm.account && (
                        <Link to="/portal/events" className="link-arrow text-sm">Find your tickets anytime in the Member Portal →</Link>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <PrintSheet open={printing === 'tickets'} onClose={() => setPrinting(null)} title="E-tickets">
        <div className="space-y-4">
          {vm.registration?.tickets.map((t) => <TicketCard key={t.id} ticket={t} event={ev ?? undefined} />)}
        </div>
      </PrintSheet>
      <PrintSheet open={printing === 'receipt'} onClose={() => setPrinting(null)} title="Provisional receipt">
        {vm.registration?.payment && <ProvisionalReceipt payment={vm.registration.payment} />}
      </PrintSheet>
    </>
  );
};
