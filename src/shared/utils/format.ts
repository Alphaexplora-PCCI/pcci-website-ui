/** Pure formatting helpers. */
import { industryShort } from '../models/content/industries';
import type { ChamberEvent, MembershipStatus, PaymentMethodId, PaymentStatus } from '../models/types';

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });

export const formatPeso = (amount: number): string => (amount === 0 ? 'Free' : peso.format(amount));
export const formatPesoStrict = (amount: number): string => peso.format(amount);

export const formatDate = (iso: string | null, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }): string =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', opts) : 'Date to be confirmed';

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-zÀ-ÿ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

export const pad2 = (n: number): string => n.toString().padStart(2, '0');

export const formatBytes = (bytes: number): string =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export const daysUntil = (iso: string | null): number | null => {
  if (!iso) return null;
  const ms = new Date(`${iso}T23:59:59`).getTime() - Date.now();
  return Math.ceil(ms / 86_400_000);
};

/** A listing's industry as shown: what the business does when it chose "Other service activities". */
export const industryLabel = (m: { industry: string; industryOther?: string | null }): string =>
  m.industry === 'Other service activities' && m.industryOther ? m.industryOther : m.industry;

/** The same, shortened for tags and chips. */
export const industryTag = (m: { industry: string; industryOther?: string | null }): string =>
  m.industry === 'Other service activities' && m.industryOther ? m.industryOther : industryShort(m.industry);

export const membershipStatusLabel: Record<MembershipStatus, string> = {
  PENDING_REVIEW: 'Under review',
  APPROVED_FOR_PAYMENT: 'Approved, awaiting payment',
  ACTIVE: 'Active',
  EXPIRED: 'Expired',
  REJECTED: 'Not approved',
  TERMINATED: 'Terminated',
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  PAID: 'Paid',
  FAILED: 'Failed',
};

export const paymentMethodLabel: Record<PaymentMethodId, string> = {
  gcash: 'GCash',
  maya: 'Maya',
  qrph: 'QR Ph',
  card: 'Credit / Debit card',
  bank: 'Online banking',
  manual: 'Bank deposit (discontinued)',
};

export const eventRateLabel = (ev: Pick<ChamberEvent, 'memberRate' | 'guestRate'>): string =>
  ev.memberRate === 0 && ev.guestRate === 0 ? 'Free admission' : `Members ${formatPeso(ev.memberRate)} · Guests ${formatPeso(ev.guestRate)}`;

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** "Dec 14, 2026, 3:05 PM" (Manila time), for logs. */
export const formatDateTimeFull = (iso: string): string =>
  new Date(iso).toLocaleString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' });

/** "today", "yesterday", "3 days ago", else a short date. */
export const formatAgo = (iso: string): string => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return `today, ${new Date(iso).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}`;
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
};
