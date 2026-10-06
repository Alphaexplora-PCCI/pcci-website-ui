import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowLeft, CalendarDays, Check, CheckCircle2, Loader2, MapPin, X } from 'lucide-react';
import type { EventsViewModel } from '../viewModels/useEventsViewModel';
import { RegistrantFields } from '../../../shared/components/RegistrantFields';
import { PaymentPicker } from '../../../shared/components/PaymentPicker';
import { CTAButton } from '../../../shared/components/CTAButton';
import { useIsDesktop } from '../../../shared/hooks/useMediaQuery';
import { formatPeso } from '../../../shared/utils/format';

const fade = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -16 },
  transition: { duration: 0.2 },
};

/** Side panel (desktop) / bottom sheet (mobile) for event registration. */
export const RegistrationDrawer = ({ vm }: { vm: EventsViewModel }) => {
  const isDesktop = useIsDesktop();
  const lenis = useLenis();
  const ev = vm.selectedEvent;
  const open = Boolean(ev);
  const steps = vm.isPaid ? ['Your details', 'Payment', 'Confirmation'] : ['Your details', 'Confirmation'];
  const stepIdx = vm.step === 'details' ? 0 : vm.step === 'payment' ? 1 : steps.length - 1;
  const { closeRegistration } = vm;

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRegistration();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, lenis, closeRegistration]);

  return (
    <AnimatePresence>
      {open && ev && (
        <motion.div key="reg" className="fixed inset-0 z-[90]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div className="absolute inset-0 bg-navy-950/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={vm.closeRegistration} />
          <motion.aside
            role="dialog"
            aria-modal
            aria-labelledby="reg-title"
            data-lenis-prevent
            initial={isDesktop ? { x: '100%' } : { y: '100%' }}
            animate={isDesktop ? { x: 0 } : { y: 0 }}
            exit={isDesktop ? { x: '100%' } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 36 }}
            className="absolute bottom-0 right-0 flex max-h-[94svh] w-full flex-col overflow-hidden rounded-t-2xl bg-white lg:top-0 lg:max-h-none lg:w-[520px] lg:rounded-none"
          >
            {/* Header */}
            <div className="border-b border-line px-6 pb-5 pt-4 sm:px-8 lg:pt-6">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line lg:hidden" />
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-royal-600">Event registration · {formatPeso(ev.fee)}</p>
                  <h2 id="reg-title" className="mt-1 text-xl font-bold leading-snug text-navy-900">
                    {ev.title}
                  </h2>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate">
                    <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{ev.dateLabel}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{ev.venue}</span>
                  </p>
                </div>
                <button type="button" onClick={vm.closeRegistration} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line text-navy-900 hover:bg-surface" aria-label="Close">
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

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 pb-safe pt-6 sm:px-8">
              <AnimatePresence mode="wait">
                {vm.step === 'details' && (
                  <motion.form
                    key="details"
                    {...fade}
                    onSubmit={(e) => {
                      e.preventDefault();
                      void vm.submitDetails();
                    }}
                    noValidate
                    className="pb-6"
                  >
                    <p className="mb-5 text-[15px] text-slate">Please provide the following details. All fields are required.</p>
                    <RegistrantFields form={vm.form} idPrefix="ev" />
                    {vm.submitError && <p className="mt-4 text-sm font-semibold text-maroon-700">{vm.submitError}</p>}
                    <div className="mt-7">
                      <CTAButton type="submit" tone="navy" size="lg" fullWidth disabled={vm.isSubmitting} icon={vm.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}>
                        {vm.isPaid ? `Continue to payment · ${formatPeso(ev.fee)}` : 'Complete registration'}
                      </CTAButton>
                    </div>
                  </motion.form>
                )}

                {vm.step === 'payment' && (
                  <motion.div key="payment" {...fade} className="pb-6">
                    <button type="button" onClick={() => vm.setStep('details')} className="mb-5 flex items-center gap-1 text-sm font-semibold text-royal-600">
                      <ArrowLeft className="h-4 w-4" /> Back to details
                    </button>
                    <PaymentPicker
                      methods={vm.paymentMethods}
                      selected={vm.checkout.method}
                      onSelect={vm.checkout.setMethod}
                      amount={ev.fee}
                      amountLabel="Registration fee"
                      amountNote={`${vm.form.values.firstName} ${vm.form.values.lastName} · ${vm.form.values.email}`}
                      disabled={vm.isSubmitting}
                    />
                    {vm.submitError && <p className="mt-4 text-sm font-semibold text-maroon-700">{vm.submitError}</p>}
                    <div className="mt-6">
                      <CTAButton onClick={() => void vm.submitPayment()} tone="gold" size="lg" fullWidth disabled={vm.isSubmitting} icon={vm.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}>
                        {vm.checkout.phase === 'confirming' ? 'Confirming payment…' : `Pay ${formatPeso(ev.fee)}`}
                      </CTAButton>
                    </div>
                  </motion.div>
                )}

                {vm.step === 'done' && vm.registration && (
                  <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-8">
                    <div className="rounded-2xl border border-line p-6">
                      <CheckCircle2 className="h-10 w-10 text-green-700" />
                      <p className="mt-4 text-xl font-bold text-navy-900">You’re registered, {vm.form.values.firstName}.</p>
                      <p className="mt-1 text-[15px] text-slate">A confirmation will be sent to {vm.form.values.email}.</p>
                      <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
                        <div className="flex justify-between gap-4">
                          <dt className="text-slate">Reference no.</dt>
                          <dd className="font-bold tracking-wide text-navy-900">{vm.registration.reference}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-slate">Event</dt>
                          <dd className="text-right font-medium text-ink">{ev.title}</dd>
                        </div>
                        {vm.registration.payment && (
                          <div className="flex justify-between gap-4">
                            <dt className="text-slate">Payment</dt>
                            <dd className="text-right font-medium text-ink">
                              {formatPeso(vm.registration.payment.amount)} paid · {vm.registration.payment.reference}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                    <div className="mt-5">
                      <CTAButton onClick={vm.closeRegistration} tone="outline" fullWidth icon={false}>
                        Close
                      </CTAButton>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
