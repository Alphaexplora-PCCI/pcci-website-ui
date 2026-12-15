import type { MembershipStatus, PaymentStatus, TicketStatus } from '../../../shared/models/types';
import { membershipStatusLabel, paymentStatusLabel } from '../../../shared/utils/format';
import { Badge, type Tone } from './adminUi';

type AnyStatus = MembershipStatus | PaymentStatus | TicketStatus;

const TONE: Record<AnyStatus, Tone> = {
  ACTIVE: 'success',
  PAID: 'success',
  VALID: 'success',
  APPROVED_FOR_PAYMENT: 'primary',
  PENDING_REVIEW: 'warning',
  EXPIRED: 'danger',
  REJECTED: 'danger',
  TERMINATED: 'neutral',
  FAILED: 'danger',
  USED: 'neutral',
  CANCELLED: 'danger',
};

const LABEL: Record<AnyStatus, string> = {
  ...membershipStatusLabel,
  APPROVED_FOR_PAYMENT: 'Awaiting payment',
  ...paymentStatusLabel,
  VALID: 'Valid',
  USED: 'Checked in',
  CANCELLED: 'Cancelled',
};

/** Status badge in the admin's style (small uppercase, tinted). */
export const StatusBadge = ({ status }: { status: AnyStatus }) => <Badge tone={TONE[status]}>{LABEL[status]}</Badge>;
