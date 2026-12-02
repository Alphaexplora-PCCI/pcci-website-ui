import { memo } from 'react';
import { Link } from 'react-router';
import { Loader2, LogIn, UserRound } from 'lucide-react';
import { useLoginViewModel } from '../viewModels/useLoginViewModel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { Seal } from '../../../shared/components/Seal';

/** Member login (mock). Demo accounts let reviewers see every membership state. */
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
              <input type="password" autoComplete="current-password" value={vm.password} onChange={(e) => vm.setPassword(e.target.value)} className="field-input" />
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

        <section className="rounded-2xl border border-dashed border-gold-500/40 bg-gold-50 p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-wide text-gold-500 uppercase">Demo only</p>
          <h2 className="mt-1 text-lg font-bold text-navy-900">Try the Member Portal</h2>
          <p className="mt-1 text-sm text-slate">Real accounts will come from the Node.js API. Pick a demo account to preview each membership state (demo data resets each time).</p>
          <ul className="mt-5 space-y-3">
            {vm.demoLogins.map((d) => (
              <li key={d.accountId}>
                <button type="button" onClick={() => vm.signInWithDemo(d.accountId)} className="flex w-full items-center gap-4 rounded-xl border border-line bg-white p-4 text-left transition-colors hover:border-royal-600/40">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-navy-900 text-gold-400"><UserRound className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-navy-900">{d.label}</span>
                    <span className="block truncate text-xs text-slate">{d.email}</span>
                  </span>
                  <StatusBadge status={d.status} className="hidden sm:inline-flex" />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-slate">Or sign in with any demo email above and any password (4+ characters).</p>
        </section>
      </div>
    </div>
  );
});
Login.displayName = 'Login';
