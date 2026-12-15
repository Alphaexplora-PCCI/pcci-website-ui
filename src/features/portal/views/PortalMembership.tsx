import { Award, IdCard, Lock } from 'lucide-react';
import type { PortalViewModel } from '../viewModels/usePortalViewModel';
import { useMembershipViewModel } from '../viewModels/useMembershipViewModel';
import { DuesPaymentPanel } from '../../../shared/components/DuesPaymentPanel';
import { PrintSheet } from '../../../shared/components/PrintSheet';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { formatDate, formatPesoStrict } from '../../../shared/utils/format';
import { MemberIdCard } from './MemberIdCard';
import { MembershipCertificate } from './MembershipCertificate';

/** Portal › Membership: status, renewal or first payment, certificate and e-ID. */
export const PortalMembership = ({ vm }: { vm: PortalViewModel }) => {
  const m = useMembershipViewModel();
  const a = vm.account!;
  const isActive = a.status === 'ACTIVE';
  const canPay = a.status === 'APPROVED_FOR_PAYMENT' || a.status === 'EXPIRED' || vm.renewalDue;
  const showPayment = canPay || m.showPay || Boolean(m.dues.result);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold text-navy-900">Membership status</h2>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-xs text-slate">Status</dt><dd className="mt-1"><StatusBadge status={a.status} /></dd></div>
          <div><dt className="text-xs text-slate">Tier</dt><dd className="mt-1 font-semibold text-ink">{vm.tier?.name}</dd></div>
          <div><dt className="text-xs text-slate">Annual dues</dt><dd className="mt-1 font-semibold text-ink">{vm.tier ? formatPesoStrict(vm.tier.annualFee) : 'Not set'}</dd></div>
          <div><dt className="text-xs text-slate">{a.status === 'EXPIRED' ? 'Expired on' : 'Valid until'}</dt><dd className="mt-1 font-semibold text-ink">{a.expiresOn ? formatDate(a.expiresOn) : 'Not set'}</dd></div>
        </dl>
        {a.status === 'PENDING_REVIEW' && <Notice className="mt-5">Your application ({a.applicationRef}) is under review. Payment opens once it’s approved.</Notice>}
        {a.status === 'TERMINATED' && (
          <Notice tone="warning" className="mt-5">
            Your membership was ended by the chamber, so member rates, members-only events and files, and your directory listing are no longer available. You can still see your
            receipts under Payments. If you think this is a mistake, please contact the Secretariat at pccimarikinaorg@gmail.com.
          </Notice>
        )}
        {isActive && !vm.renewalDue && !m.showPay && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <p className="text-sm text-slate">Renewal reminders are sent by email and SMS 30 days before expiry.</p>
            <CTAButton tone="outline" onClick={() => m.setShowPay(true)} icon={false}>Renew early</CTAButton>
          </div>
        )}
      </section>

      {showPayment && a.status !== 'PENDING_REVIEW' && (
        <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold text-navy-900">{m.dues.isRenewal ? 'Renew your membership' : 'Pay your membership dues'}</h2>
          <p className="mb-6 mt-1 text-[15px] text-slate">
            {m.dues.isRenewal ? 'No re-vetting needed. Pay to extend your membership by one year.' : 'Your application was approved. Pay to activate your membership.'}
          </p>
          <DuesPaymentPanel dues={m.dues} doneAction={<CTAButton to="/portal" tone="navy">Back to overview</CTAButton>} />
        </section>
      )}

      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold text-navy-900">Membership documents</h2>
        {isActive ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <button type="button" onClick={() => m.openDoc('certificate')} className="flex items-center gap-4 rounded-xl border border-line p-5 text-left hover:border-royal-600/40">
              <Award className="h-8 w-8 shrink-0 text-gold-500" />
              <span><span className="block font-semibold text-navy-900">Certificate of Membership</span><span className="block text-sm text-slate">View, print or save as PDF</span></span>
            </button>
            <button type="button" onClick={() => m.openDoc('id')} className="flex items-center gap-4 rounded-xl border border-line p-5 text-left hover:border-royal-600/40">
              <IdCard className="h-8 w-8 shrink-0 text-royal-600" />
              <span><span className="block font-semibold text-navy-900">Digital Member ID</span><span className="block text-sm text-slate">Show it to avail member perks</span></span>
            </button>
          </div>
        ) : (
          <p className="mt-4 flex items-center gap-2 text-sm text-slate"><Lock className="h-4 w-4" /> Available once your membership is active.</p>
        )}
      </section>

      <PrintSheet open={m.doc === 'certificate'} onClose={m.closeDoc} title="Certificate of Membership">
        <MembershipCertificate account={a} tier={vm.tier} />
      </PrintSheet>
      <PrintSheet open={m.doc === 'id'} onClose={m.closeDoc} title="Digital Member ID">
        <MemberIdCard account={a} tier={vm.tier} />
      </PrintSheet>
    </div>
  );
};
