import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { ArrowLeft, Check, FileCheck2, Loader2, Pencil } from 'lucide-react';
import type { JoinViewModel } from '../viewModels/useJoinViewModel';
import { RegistrantFields } from '../../../shared/components/RegistrantFields';
import { FileDropField } from '../../../shared/components/FileDropField';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { formatBytes, formatPesoStrict } from '../../../shared/utils/format';
import { MembershipConfirmation } from './MembershipConfirmation';

const STEPS = ['Applicant', 'Documents', 'Review', 'Submitted'];

const fade = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -16 },
  transition: { duration: 0.2 },
};

/** Vetting-first membership application (no payment at this stage). */
export const MembershipForm = ({ vm }: { vm: JoinViewModel }) => {
  const ref = useRef<HTMLDivElement>(null);
  // Bring the top of the form back into view when the step changes.
  useEffect(() => {
    const el = ref.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [vm.step]);

  return (
  <div ref={ref} className="scroll-mt-24 rounded-2xl border border-line bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,22,64,0.35)] sm:p-8">
    <ol className="flex items-center gap-2" aria-label="Progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2 last:flex-none">
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${i < vm.stepIndex ? 'bg-green-700 text-white' : i === vm.stepIndex ? 'bg-navy-900 text-white' : 'bg-surface text-slate'}`}>
            {i < vm.stepIndex ? <Check className="h-4 w-4" /> : i + 1}
          </span>
          <span className={`hidden text-sm font-semibold md:inline ${i <= vm.stepIndex ? 'text-ink' : 'text-slate'}`}>{s}</span>
          {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < vm.stepIndex ? 'bg-green-700' : 'bg-line'}`} />}
        </li>
      ))}
    </ol>

    <div className="mt-8">
      <AnimatePresence mode="wait">
        {vm.step === 'applicant' && (
          <motion.form
            key="applicant"
            {...fade}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              vm.submitApplicant();
            }}
          >
            <h2 className="text-2xl font-bold text-navy-900">Membership application</h2>
            <p className="mb-6 mt-1.5 text-[15px] text-slate">Tell us about you and your business. All fields are required.</p>
            <h3 className="mb-3 font-display text-lg font-bold text-night">Contact person</h3>
            <RegistrantFields form={vm.form} idPrefix="join" />

            <h3 className="mb-3 mt-8 font-display text-lg font-bold text-night">Business</h3>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Registered business name <span className="text-maroon-700">*</span></span>
              <input value={vm.businessName} onChange={(e) => vm.setBusinessName(e.target.value)} placeholder="As shown on your DTI/SEC registration" aria-invalid={vm.businessError ? true : undefined} className="field-input" />
              {vm.businessError && <span className="mt-1.5 block text-sm font-medium text-maroon-700">{vm.businessError}</span>}
            </label>

            <fieldset className="mt-6">
              <legend className="mb-3 text-sm font-semibold text-ink">Membership tier <span className="text-maroon-700">*</span></legend>
              <div className="grid gap-2.5">
                {vm.tiers.map((t) => {
                  const active = vm.tierId === t.id;
                  return (
                    <label key={t.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${active ? 'border-royal-600 bg-royal-50 ring-1 ring-royal-600' : 'border-line hover:border-slate/40'}`}>
                      <input type="radio" name="tier" checked={active} onChange={() => vm.setTierId(t.id)} className="mt-1 h-4 w-4 accent-royal-600" />
                      <span className="flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-semibold text-navy-900">{t.name}</span>
                          <span className="text-sm font-bold text-navy-900">{formatPesoStrict(t.annualFee)}<span className="font-normal text-slate"> / year</span></span>
                        </span>
                        <span className="mt-0.5 block text-sm text-slate">{t.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {vm.tierError && <p className="mt-2 text-sm font-medium text-maroon-700">{vm.tierError}</p>}
              {vm.tiers.some((t) => t.isPlaceholderAmount) && <p className="mt-2 text-xs text-slate">Fees shown are sample amounts pending Board approval.</p>}
            </fieldset>
            <div className="mt-8">
              <CTAButton type="submit" tone="navy" size="lg" fullWidth>Continue to documents</CTAButton>
            </div>
          </motion.form>
        )}

        {vm.step === 'documents' && (
          <motion.div key="documents" {...fade}>
            <button type="button" onClick={() => vm.setStep('applicant')} className="mb-5 flex items-center gap-1 text-sm font-semibold text-royal-600">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h2 className="text-2xl font-bold text-navy-900">Upload your documents</h2>
            <p className="mb-6 mt-1.5 text-[15px] text-slate">The Membership Committee uses these to verify your business. Clear photos or scans are fine.</p>
            <div className="space-y-5">
              {vm.requiredDocuments.map((d) => (
                <FileDropField key={d.id} label={d.label} hint={d.hint} file={vm.docs[d.id] ?? null} error={vm.docErrors[d.id]} onChange={(f) => vm.setDocument(d.id, f)} />
              ))}
            </div>
            <div className="mt-8">
              <CTAButton tone="navy" size="lg" fullWidth onClick={vm.submitDocuments}>Review application</CTAButton>
            </div>
          </motion.div>
        )}

        {vm.step === 'review' && (
          <motion.div key="review" {...fade}>
            <button type="button" onClick={() => vm.setStep('documents')} className="mb-5 flex items-center gap-1 text-sm font-semibold text-royal-600">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h2 className="text-2xl font-bold text-navy-900">Review and submit</h2>
            <p className="mb-6 mt-1.5 text-[15px] text-slate">Check your details before submitting. You won’t be charged now.</p>

            <dl className="divide-y divide-line rounded-xl border border-line text-sm">
              {[
                ['Contact person', `${vm.form.values.firstName} ${vm.form.values.lastName}`],
                ['Contact number', vm.form.values.contactNumber],
                ['Email', vm.form.values.email],
                ['Business', vm.businessName],
                ['Membership tier', vm.selectedTier ? `${vm.selectedTier.name} · ${formatPesoStrict(vm.selectedTier.annualFee)} / year` : 'Not chosen'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-slate">{k}</dt>
                  <dd className="text-right font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <button type="button" onClick={() => vm.setStep('applicant')} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-royal-600">
              <Pencil className="h-3.5 w-3.5" /> Edit details
            </button>

            <ul className="mt-5 space-y-2">
              {vm.requiredDocuments.map((d) => (
                <li key={d.id} className="flex items-center gap-3 rounded-lg bg-surface px-4 py-3 text-sm">
                  <FileCheck2 className="h-4 w-4 shrink-0 text-green-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{d.label}</span>
                    <span className="block truncate text-xs text-slate">{vm.docs[d.id]?.name} · {vm.docs[d.id] ? formatBytes(vm.docs[d.id]!.size) : ''}</span>
                  </span>
                </li>
              ))}
            </ul>

            <Notice className="mt-6">
              No payment is collected now. Once the Membership Committee approves your application, you’ll receive a secure payment link by email for your annual dues.
            </Notice>

            <label className="mt-6 flex items-start gap-3 rounded-xl border border-line p-4 text-sm text-ink">
              <input type="checkbox" checked={vm.consent} onChange={(e) => vm.setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-royal-600" />
              <span>
                I consent to PCCI New Marikina collecting and processing my personal information and the documents I uploaded for the purpose of evaluating my membership application, in accordance with the <strong>Data Privacy Act of 2012 (RA 10173)</strong> and the{' '}
                <Link to="/privacy" target="_blank" className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                  Privacy Policy
                </Link>
                , and I agree to the{' '}
                <Link to="/terms" target="_blank" className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                  Terms and Conditions
                </Link>
                . I certify that the information I provided is true and correct.
              </span>
            </label>
            {vm.consentError && <p className="mt-2 text-sm font-medium text-maroon-700" role="alert">{vm.consentError}</p>}
            {vm.submitError && <p className="mt-2 text-sm font-medium text-maroon-700">{vm.submitError}</p>}
            <div className="mt-6">
              <CTAButton tone="gold" size="lg" fullWidth onClick={() => void vm.submitApplication()} disabled={vm.isSubmitting} icon={vm.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}>
                {vm.isSubmitting ? 'Submitting…' : 'Submit application'}
              </CTAButton>
            </div>
          </motion.div>
        )}

        {vm.step === 'done' && vm.application && (
          <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <MembershipConfirmation application={vm.application} tierName={vm.selectedTier?.name ?? ''} />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <CTAButton to="/events" tone="navy">Browse events</CTAButton>
              <CTAButton onClick={vm.startOver} tone="outline" icon={false}>Submit another application</CTAButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </div>
);
};
