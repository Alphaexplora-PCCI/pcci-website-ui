import { memo } from 'react';
import { Link } from 'react-router';
import { Loader2, LogIn } from 'lucide-react';
import { useLoginViewModel } from '../viewModels/useLoginViewModel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { Seal } from '../../../shared/components/Seal';
import { PasswordInput } from '../../../shared/components/PasswordInput';

/** Member login (Member Portal). */
export const Login = memo(() => {
  const vm = useLoginViewModel();
  return (
    <div className="min-h-[85vh] bg-surface px-5 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <span className="inline-block rounded-full bg-white p-0.5 ring-1 ring-line"><Seal size={48} /></span>
          <h1 className="mt-5 text-2xl font-bold text-navy-900">Member login</h1>
          <p className="mt-1 text-[15px] text-slate">Access your membership, e-tickets, receipts and directory profile.</p>
          {vm.account && (
            <Notice className="mt-5">
              You’re signed in as <strong>{vm.account.person.email}</strong>. <Link to="/portal" className="font-semibold text-royal-600 underline">Go to portal</Link> or{' '}
              <button type="button" onClick={vm.signOut} className="font-semibold text-royal-600 underline">sign out</button>.
            </Notice>
          )}
          <form
            noValidate
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void vm.submit();
            }}
          >
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Email</span>
              <input type="email" autoComplete="email" value={vm.email} onChange={(e) => vm.setEmail(e.target.value)} className="field-input" />
            </label>
            <label className="block">
              <span className="mb-1.5 flex justify-between text-sm font-semibold text-ink">
                Password
                <a href="mailto:pccimarikinaorg@gmail.com?subject=Password%20reset" className="font-medium text-royal-600">Forgot password?</a>
              </span>
              <PasswordInput autoComplete="current-password" value={vm.password} onChange={(e) => vm.setPassword(e.target.value)} className="field-input" />
            </label>
            {vm.error && <p className="text-sm font-medium text-maroon-700" role="alert">{vm.error}</p>}
            <CTAButton type="submit" tone="navy" size="lg" fullWidth disabled={vm.isSigningIn} icon={vm.isSigningIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}>
              {vm.isSigningIn ? 'Signing in…' : 'Log in'}
            </CTAButton>
          </form>
          <p className="mt-6 border-t border-line pt-5 text-sm text-slate">
            Not a member yet? <Link to="/join" className="font-semibold text-royal-600">Apply for membership</Link>
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold text-navy-900">First time logging in?</h2>
          <ol className="mt-4 space-y-4 text-[15px] text-slate">
            <li>
              <span className="block font-semibold text-ink">1. Apply for membership</span>
              The Membership Committee reviews your documents.
            </li>
            <li>
              <span className="block font-semibold text-ink">2. Pay from the link we email you</span>
              Once approved, you get a payment link. That is where you choose your Member Portal password.
            </li>
            <li>
              <span className="block font-semibold text-ink">3. Log in here</span>
              Use the email you applied with and the password you chose.
            </li>
          </ol>
          <p className="mt-6 border-t border-line pt-5 text-sm text-slate">
            Already a member but never set a password? Email the Secretariat and we’ll send you a new link.
          </p>
        </section>
      </div>
    </div>
  );
});
Login.displayName = 'Login';
