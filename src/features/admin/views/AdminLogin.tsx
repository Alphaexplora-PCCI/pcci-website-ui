import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useAdminLoginViewModel } from '../viewModels/useAdminLoginViewModel';
import { Seal } from '../../../shared/components/Seal';
import { Btn, Field } from './adminUi';

/** Secretariat sign-in (mock). */
export const AdminLogin = () => {
  const vm = useAdminLoginViewModel();
  return (
    <div className="grid min-h-svh bg-paper lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-night text-white lg:flex lg:flex-col lg:justify-between">
        <div className="px-12 pt-12">
          <Seal size={56} />
        </div>
        <div className="px-12 py-10">
          <h1 className="font-display text-[clamp(3rem,5vw,4.5rem)] leading-[0.92] font-extrabold tracking-[-0.04em]">
            The chamber,
            <br />
            <span className="text-gold-400">run from one desk.</span>
          </h1>
          <p className="mt-6 max-w-md text-white/70">
            Review applications, verify deposits, issue Official Receipts, check in event guests and keep the website current.
          </p>
        </div>
        <figure className="mx-12 mb-12 overflow-hidden rounded-[28px]">
          <img src="/images/community-meeting.webp" alt="PCCI New Marikina members at a chamber meeting" className="aspect-[16/7] w-full object-cover" decoding="async" />
        </figure>
      </section>

      <section className="flex flex-col px-5 py-8 sm:px-10">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate hover:text-night">
          <ArrowLeft className="h-4 w-4" /> Back to the website
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <Seal size={48} className="lg:hidden" />
          <h2 className="mt-6 font-display text-[34px] leading-tight font-extrabold tracking-[-0.03em] text-night lg:mt-0">Secretariat sign-in</h2>
          <p className="mt-2 text-[15px] text-slate">For chamber staff and officers only.</p>
          <form onSubmit={vm.submit} className="mt-8 space-y-4" noValidate>
            <Field label="Email">
              <input type="email" autoComplete="username" value={vm.email} onChange={(e) => vm.setEmail(e.target.value)} className="field-input" required />
            </Field>
            <Field label="Password">
              <input type="password" autoComplete="current-password" value={vm.password} onChange={(e) => vm.setPassword(e.target.value)} className="field-input" required />
            </Field>
            {vm.error && (
              <p role="alert" className="text-sm text-maroon-700">
                {vm.error}
              </p>
            )}
            <Btn type="submit" busy={vm.busy} className="w-full">
              Sign in
            </Btn>
          </form>
          <div className="mt-8 border-t border-line pt-5 text-sm text-slate">
            <p>
              Demo: <span className="font-semibold text-ink">{vm.demoEmail}</span> with any password of 4+ characters.
            </p>
            <Btn tone="quiet" className="mt-2" onClick={vm.useDemo}>
              Fill in the demo login
            </Btn>
          </div>
        </div>
      </section>
    </div>
  );
};
