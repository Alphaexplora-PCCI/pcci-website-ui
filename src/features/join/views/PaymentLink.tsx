import { memo } from 'react';
import { useParams } from 'react-router';
import { LinkIcon } from 'lucide-react';
import { usePaymentLinkViewModel } from '../viewModels/usePaymentLinkViewModel';
import { DuesPaymentPanel } from '../../../shared/components/DuesPaymentPanel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { EmptyState } from '../../../shared/components/EmptyState';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { Loader } from '../../../shared/components/Loader';
import { Seal } from '../../../shared/components/Seal';

/** Payment page reached from the emailed link after the application is approved. */
export const PaymentLink = memo(() => {
  const { token = '' } = useParams();
  const vm = usePaymentLinkViewModel(token);

  if (vm.isLoading) return <Loader />;
  if (vm.invalid || !vm.link)
    return (
      <div className="bg-surface px-5 pb-24 pt-36">
        <EmptyState icon={<LinkIcon className="h-6 w-6" />} title="This payment link is invalid or has already been used" body="If you were recently approved, log in to the Member Portal to pay your dues, or contact the Secretariat." action={<CTAButton to="/login">Member login</CTAButton>} />
      </div>
    );

  const { account, tier } = vm.link;
  return (
    <div className="min-h-[80vh] bg-surface px-5 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-5">
          <div className="rounded-2xl bg-navy-900 p-7 text-white">
            <span className="inline-block rounded-full bg-white p-1"><Seal size={48} /></span>
            <p className="mt-5 text-sm font-semibold text-gold-400">Membership approved</p>
            <h1 className="mt-1 text-2xl font-bold">Welcome, {account.person.firstName}!</h1>
            <p className="mt-2 text-sm text-white/75">Your application for <strong className="text-white">{account.businessName}</strong> has been approved by the Membership Committee. Pay your annual dues to activate your membership.</p>
            <dl className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-white/60">Application</dt><dd className="font-semibold">{account.applicationRef}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-white/60">Tier</dt><dd className="font-semibold">{tier.name}</dd></div>
              <div className="flex items-center justify-between gap-4"><dt className="text-white/60">Status</dt><dd><StatusBadge status={account.status} className="bg-white" /></dd></div>
            </dl>
          </div>
        </aside>
        <section className="rounded-2xl border border-line bg-white p-6 sm:p-8 lg:col-span-7">
          <h2 className="mb-6 text-2xl font-bold text-navy-900">Pay annual dues</h2>
          <DuesPaymentPanel dues={vm.dues} doneAction={<CTAButton to={vm.isSignedIn ? '/portal' : '/login?next=/portal'} tone="navy">Go to Member Portal</CTAButton>} />
        </section>
      </div>
    </div>
  );
});
PaymentLink.displayName = 'PaymentLink';
