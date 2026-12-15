import { Link } from 'react-router';
import { useAdminLoginViewModel } from '../viewModels/useAdminLoginViewModel';
import { Seal } from '../../../shared/components/Seal';
import { Btn, Field, Notice } from './adminUi';
import { PasswordInput } from '../../../shared/components/PasswordInput';

/** Secretariat sign-in: a photo of the members, and a plain form. */
export const AdminLogin = () => {
  const vm = useAdminLoginViewModel();
  return (
    <div className="admin-ui grid min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <figure className="relative hidden border-r border-adm-line lg:block">
        <img src="/images/community-members.webp" alt="PCCI New Marikina members at a chamber gathering" className="absolute inset-0 h-full w-full object-cover" decoding="async" />
        <figcaption className="absolute right-0 bottom-0 left-0 bg-adm-ground px-6 py-3 text-[13px] text-adm-muted">Members at a chamber gathering, Marikina City.</figcaption>
      </figure>

      <section className="flex flex-col px-5 py-6 sm:px-12">
        <Link to="/" className="self-start text-[13px] text-adm-muted underline-offset-2 hover:text-adm-strong hover:underline">
          ← Back to the website
        </Link>
        <div className="flex flex-1 flex-col justify-center py-12">
          <div className="w-full max-w-[380px]">
            <div className="flex items-center gap-3">
              <Seal size={40} />
              <span className="leading-tight">
                <span className="adm-head block text-[17px] font-semibold text-adm-strong">PCCI New Marikina</span>
                <span className="block text-[13px] text-adm-muted">Secretariat</span>
              </span>
            </div>
            <h1 className="mt-10 text-[30px] text-adm-strong">Sign in</h1>
            <p className="mt-1 text-sm text-adm-muted">For the chamber’s staff and officers.</p>
            <form onSubmit={vm.submit} className="mt-7 space-y-4" noValidate>
              {vm.error && <Notice tone="danger" title={vm.error} />}
              <Field label="Email">
                <input type="email" autoComplete="username" value={vm.email} onChange={(e) => vm.setEmail(e.target.value)} className="adm-input" required />
              </Field>
              <Field label="Password">
                <PasswordInput tone="admin" autoComplete="current-password" value={vm.password} onChange={(e) => vm.setPassword(e.target.value)} className="adm-input" required />
              </Field>
              <Btn type="submit" size="L" fullWidth loading={vm.busy}>
                Login
              </Btn>
            </form>
            <p className="mt-8 border-t border-adm-line pt-4 text-[13px] text-adm-muted">
              Forgot your password? Ask whoever manages the chamber’s website to reset it.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
