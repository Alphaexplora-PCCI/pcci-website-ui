import { CheckCircle2 } from 'lucide-react';
import type { MembershipApplication } from '../../../shared/models/types';
import { StatusBadge } from '../../../shared/components/StatusBadge';

const NEXT = [
  { t: 'Application received', b: 'Status: Under review', done: true },
  { t: 'Membership Committee review', b: 'The Secretariat will email you the result', done: false },
  { t: 'Payment link sent', b: 'Pay your annual dues online or by bank deposit', done: false },
  { t: 'Membership activated', b: 'Directory profile published and digital member ID unlocked', done: false },
];

/** Shown after a successful application submission (status PENDING_REVIEW). */
export const MembershipConfirmation = ({ application, tierName }: { application: MembershipApplication; tierName: string }) => (
  <div>
    <CheckCircle2 className="h-11 w-11 text-green-700" />
    <h2 className="mt-4 text-2xl font-bold text-navy-900">Application submitted, {application.applicant.firstName}.</h2>
    <p className="mt-2 text-[15px] text-slate">
      We’ve sent a confirmation to <strong className="text-ink">{application.applicant.email}</strong>. The Secretariat may contact you at{' '}
      <strong className="text-ink">{application.applicant.contactNumber}</strong> if anything needs clarifying.
    </p>
    <dl className="mt-6 divide-y divide-line rounded-xl border border-line text-sm">
      <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-slate">Reference no.</dt><dd className="font-bold tracking-wide text-ink">{application.reference}</dd></div>
      <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-slate">Business</dt><dd className="text-right font-semibold text-ink">{application.businessName}</dd></div>
      <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-slate">Tier</dt><dd className="font-semibold text-ink">{tierName}</dd></div>
      <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-slate">Status</dt><dd><StatusBadge status={application.status} /></dd></div>
    </dl>
    <h3 className="mt-8 font-bold text-navy-900">What happens next</h3>
    <ol className="mt-4 space-y-4">
      {NEXT.map((n, i) => (
        <li key={n.t} className="flex gap-4">
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${n.done ? 'bg-green-700 text-white' : 'bg-surface text-slate'}`}>{i + 1}</span>
          <span>
            <span className="block font-semibold text-ink">{n.t}</span>
            <span className="block text-sm text-slate">{n.b}</span>
          </span>
        </li>
      ))}
    </ol>
  </div>
);
