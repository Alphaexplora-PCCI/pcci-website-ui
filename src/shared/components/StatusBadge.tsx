import type { MembershipStatus, PaymentStatus, TicketStatus } from '../models/types';
import { membershipStatusLabel, paymentStatusLabel } from '../utils/format';

type AnyStatus = MembershipStatus | PaymentStatus | TicketStatus;

const TONE: Record<AnyStatus, string> = {
  ACTIVE: 'bg-green-50 text-green-700 ring-green-700/20',
  PAID: 'bg-green-50 text-green-700 ring-green-700/20',
  VALID: 'bg-green-50 text-green-700 ring-green-700/20',
  APPROVED_FOR_PAYMENT: 'bg-royal-50 text-royal-600 ring-royal-600/20',
  PENDING_REVIEW: 'bg-gold-50 text-gold-500 ring-gold-500/30',
  PENDING_VERIFICATION: 'bg-gold-50 text-gold-500 ring-gold-500/30',
  PENDING_PAYMENT: 'bg-gold-50 text-gold-500 ring-gold-500/30',
  EXPIRED: 'bg-maroon-700/5 text-maroon-700 ring-maroon-700/20',
  REJECTED: 'bg-maroon-700/5 text-maroon-700 ring-maroon-700/20',
  FAILED: 'bg-maroon-700/5 text-maroon-700 ring-maroon-700/20',
  USED: 'bg-surface text-slate ring-line',
};

const LABEL: Record<AnyStatus, string> = {
  ...membershipStatusLabel,
  ...paymentStatusLabel,
  VALID: 'Valid',
  PENDING_PAYMENT: 'Awaiting payment',
  USED: 'Checked in',
};

export const StatusBadge = ({ status, className = '' }: { status: AnyStatus; className?: string }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${TONE[status]} ${className}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {LABEL[status]}
  </span>
);
