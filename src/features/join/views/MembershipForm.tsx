import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import type { JoinViewModel } from '../viewModels/useJoinViewModel';
import { RegistrantFields } from '../../../shared/components/RegistrantFields';
import { PaymentPicker } from '../../../shared/components/PaymentPicker';
import { CTAButton } from '../../../shared/components/CTAButton';
import { formatPeso } from '../../../shared/utils/format';
import { MembershipConfirmation } from './MembershipConfirmation';

const STEPS = ['Your details', 'Annual dues', 'Confirmation'];

const fade = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -16 },
  transition: { duration: 0.2 },
};

/**
 * Membership registration: asks ONLY for First name, Last name,
 * Contact number and Email, then dues payment, then confirmation.
 */
export const MembershipForm = ({ vm }: { vm: JoinViewModel }) => (
  <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,22,64,0.35)] sm:p-8">
    <ol className="flex items-center gap-2" aria-label="Progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2">
          <span
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
              i < vm.stepIndex ? 'bg-green-700 text-white' : i === vm.stepIndex ? 'bg-navy-900 text-white' : 'bg-surface text-slate'
            }`}
          >
            {i < vm.stepIndex ? <Check className="h-4 w-4" /> : i + 1}
          </span>
          <span className={`hidden text-sm font-semibold sm:inline ${i <= vm.stepIndex ? 'text-ink' : 'text-slate'}`}>{s}</span>
          {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < vm.stepIndex ? 'bg-green-700' : 'bg-line'}`} />}
        </li>
      ))}
    </ol>

    <div className="mt-8">
      <AnimatePresence mode="wait">
        {vm.step === 'details' && (
          <motion.form
            key="details"
            {...fade}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              vm.submitDetails();
            }}
          >
            <h2 className="text-2xl font-bold text-navy-900">Membership registration</h2>
            <p className="mb-6 mt-1.5 text-[15px] text-slate">Please provide your details. All fields are required.</p>
            <RegistrantFields form={vm.form} idPrefix="join" />
            <div className="mt-8">
              <CTAButton type="submit" tone="navy" size="lg" fullWidth>
                Continue to annual dues
              </CTAButton>
            </div>
          </motion.form>
        )}

        {vm.step === 'payment' && (
          <motion.div key="payment" {...fade}>
            <button type="button" onClick={() => vm.setStep('details')} className="mb-5 flex items-center gap-1 text-sm font-semibold text-royal-600">
              <ArrowLeft className="h-4 w-4" /> Back to details
            </button>
            <h2 className="text-2xl font-bold text-navy-900">Annual dues</h2>
            <p className="mb-6 mt-1.5 text-[15px] text-slate">
              {vm.form.values.firstName} {vm.form.values.lastName} · {vm.form.values.email}
            </p>
            <PaymentPicker
              methods={vm.paymentMethods}
              selected={vm.checkout.method}
              onSelect={vm.checkout.setMethod}
              amount={vm.plan.annualDues}
              amountLabel={vm.plan.name}
              amountNote={vm.plan.isPlaceholderAmount ? 'Sample amount — final dues to be confirmed by the chamber.' : 'Billed annually'}
              disabled={vm.isSubmitting}
            />
            {vm.submitError && <p className="mt-4 text-sm font-semibold text-maroon-700">{vm.submitError}</p>}
            <div className="mt-6">
              <CTAButton
                onClick={() => void vm.submitPayment()}
                tone="gold"
                size="lg"
                fullWidth
                disabled={vm.isSubmitting}
                icon={vm.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
              >
                {vm.checkout.phase === 'confirming' ? 'Confirming payment…' : `Pay ${formatPeso(vm.plan.annualDues)} and submit`}
              </CTAButton>
            </div>
          </motion.div>
        )}

        {vm.step === 'done' && vm.application && (
          <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <MembershipConfirmation application={vm.application} />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <CTAButton to="/events" tone="navy">
                Browse upcoming events
              </CTAButton>
              <CTAButton onClick={vm.startOver} tone="outline" icon={false}>
                Register another person
              </CTAButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </div>
);
