import { CheckCircle2 } from 'lucide-react';
import type { MembershipApplication } from '../../../shared/models/types';
import { formatPeso } from '../../../shared/utils/format';
import { Seal } from '../../../shared/components/Seal';

/** Confirmation shown after a successful application + payment. */
export const MembershipConfirmation = ({ application }: { application: MembershipApplication }) => (
  <div>
    <div className="flex items-start justify-between gap-4">
      <CheckCircle2 className="h-11 w-11 text-green-700" />
      <Seal size={44} />
    </div>
    <h2 className="mt-5 text-2xl font-bold text-navy-900">Thank you, {application.applicant.firstName}. Your application has been received.</h2>
    <p className="mt-2 text-[15px] text-slate">
      The chamber secretariat will contact you at <strong className="text-ink">{application.applicant.email}</strong> or{' '}
      <strong className="text-ink">{application.applicant.contactNumber}</strong> to complete your membership.
    </p>
    <dl className="mt-6 divide-y divide-line rounded-xl border border-line text-sm">
      {[
        ['Reference no.', application.reference],
        ['Applicant', `${application.applicant.firstName} ${application.applicant.lastName}`],
        ['Membership', application.plan.name],
        ['Dues', application.payment ? `${formatPeso(application.payment.amount)} paid` : 'Pending'],
        ...(application.payment ? [['Payment reference', application.payment.reference]] : []),
      ].map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 px-4 py-3">
          <dt className="text-slate">{k}</dt>
          <dd className="text-right font-semibold text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  </div>
);
