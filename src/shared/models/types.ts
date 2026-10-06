/**
 * MODEL — shared TypeScript types.
 * No React in this layer. Everything here should map 1:1 to what the
 * future Node.js API returns, so swapping mock data for real data is a
 * change in apiService.ts only.
 */

/* ── Site ─────────────────────────────────────────────── */

export interface NavItem {
  label: string;
  path: string;
  /** Short line shown in the mobile menu */
  hint: string;
}

export interface SiteConfig {
  shortName: string;
  legalName: string;
  founded: number;
  tagline: string;
  filipinoLine: string;
  /** Contact details — null until the chamber confirms them */
  email: string | null;
  phone: string | null;
  address: string | null;
  facebookUrl: string | null;
  focusWords: string[];
}

/* ── Home / About content ─────────────────────────────── */

export interface Pillar {
  id: string;
  index: string;
  title: string;
  tagalog: string;
  body: string;
  points: string[];
}

export interface SealPart {
  id: string;
  label: string;
  title: string;
  body: string;
  /** Focus point on the seal image, in % (0–100) */
  focus: { x: number; y: number; zoom: number };
}

export interface Milestone {
  id: string;
  when: string;
  title: string;
  body: string;
}

export interface Officer {
  id: string;
  name: string;
  role: string;
  isPlaceholder: boolean;
}

export interface Supporter {
  id: string;
  name: string;
  kind: string;
}

/* ── Directories ──────────────────────────────────────── */

export type MemberCategory =
  | 'Manufacturing'
  | 'Food & Hospitality'
  | 'Professional Services'
  | 'Retail & Fashion'
  | 'Education'
  | 'Finance'
  | 'Technology';

export interface Member {
  id: string;
  businessName: string;
  category: MemberCategory;
  barangay: string;
  memberSince: number;
  blurb: string;
  isPlaceholder: boolean;
}

export type AffiliateType = 'Government' | 'Industry Association' | 'Academe' | 'Civic' | 'Financial';

export interface Affiliate {
  id: string;
  name: string;
  type: AffiliateType;
  blurb: string;
  isPlaceholder: boolean;
}

/* ── Events ───────────────────────────────────────────── */

export type EventStatus = 'upcoming' | 'past';

export interface ChamberEvent {
  id: string;
  title: string;
  subtitle?: string;
  status: EventStatus;
  /** ISO date when known, null when "to be announced" */
  date: string | null;
  dateLabel: string;
  timeLabel?: string;
  venue: string;
  address?: string;
  /** Registration fee in PHP. 0 = free. */
  fee: number;
  posterUrl?: string;
  speaker?: { name: string; role: string };
  partners?: string[];
  tags: string[];
  highlight?: string;
  isPlaceholder: boolean;
}

/* ── Registration + payments ──────────────────────────── */

/** Exactly what the chamber asked for — nothing more. */
export interface RegistrantDetails {
  firstName: string;
  lastName: string;
  contactNumber: string;
  email: string;
}

export type RegistrantField = keyof RegistrantDetails;
export type RegistrantErrors = Partial<Record<RegistrantField, string>>;

export type PaymentMethodId = 'gcash' | 'maya' | 'card' | 'bank';

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  note: string;
}

export interface CheckoutSession {
  reference: string;
  amount: number;
  method: PaymentMethodId;
  status: 'pending' | 'paid' | 'failed';
}

export interface MembershipPlan {
  id: string;
  name: string;
  annualDues: number;
  /** True while the amount is a placeholder awaiting board approval */
  isPlaceholderAmount: boolean;
}

export interface MembershipApplication {
  reference: string;
  applicant: RegistrantDetails;
  plan: MembershipPlan;
  payment: CheckoutSession | null;
  submittedAt: string;
}

export interface EventRegistration {
  reference: string;
  eventId: string;
  registrant: RegistrantDetails;
  payment: CheckoutSession | null;
  submittedAt: string;
}
