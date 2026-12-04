/**
 * MODEL — shared TypeScript types.
 * No React in this layer. Shapes mirror what the Node.js API will return,
 * so swapping mock data for real data only touches apiService.ts.
 */

/* ── Site & navigation ───────────────────────────────── */

export interface NavLinkItem {
  label: string;
  path: string;
  hint: string;
}

export interface NavGroup {
  label: string;
  /** Direct link (no dropdown) when set */
  path?: string;
  items?: NavLinkItem[];
}

export interface SocialLink {
  label: 'Facebook' | 'LinkedIn' | 'Instagram' | 'YouTube';
  url: string | null;
}

export interface SiteConfig {
  shortName: string;
  legalName: string;
  founded: number;
  tagline: string;
  filipinoLine: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  officeHours: string | null;
  mapQuery: string;
  socials: SocialLink[];
}

export interface Stat {
  id: string;
  value: number;
  suffix?: string;
  label: string;
  isPlaceholder: boolean;
}

/* ── About ───────────────────────────────────────────── */

export interface Pillar {
  id: string;
  index: string;
  title: string;
  body: string;
  points: string[];
}

export interface OrgStatement {
  mission: string;
  vision: string;
  history: string[];
  nationalAffiliation: string;
  /** Photo shown beside the history (real chamber photo). */
  photo: { src: string; caption: string } | null;
  isDraft: boolean;
}

export interface SealPart {
  id: string;
  label: string;
  title: string;
  body: string;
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
  position: string;
  company: string;
  photoUrl: string | null;
  group: 'Officers' | 'Board of Directors';
  isPlaceholder: boolean;
}

export interface Committee {
  id: string;
  name: string;
  description: string;
  focus: string[];
  chair: string;
  isPlaceholder: boolean;
}

export interface Supporter {
  id: string;
  name: string;
  kind: string;
}

/* ── Membership ──────────────────────────────────────── */

export type MembershipStatus = 'PENDING_REVIEW' | 'APPROVED_FOR_PAYMENT' | 'ACTIVE' | 'EXPIRED' | 'REJECTED';

export type TierId = 'micro' | 'small' | 'medium' | 'large' | 'associate';

export interface MembershipTier {
  id: TierId;
  name: string;
  description: string;
  annualFee: number;
  isPlaceholderAmount: boolean;
}

export type RequiredDocumentId = 'registration' | 'permit' | 'bir2303';

export interface RequiredDocument {
  id: RequiredDocumentId;
  label: string;
  hint: string;
}

/* ── Directories ─────────────────────────────────────── */

export type Industry =
  | 'Manufacturing'
  | 'Footwear & Leathergoods'
  | 'Food & Beverage'
  | 'Retail'
  | 'Services'
  | 'Technology'
  | 'Education'
  | 'Finance';

export type BusinessType = 'B2B' | 'B2C' | 'B2B & B2C';

export interface Member {
  id: string;
  slug: string;
  businessName: string;
  industry: Industry;
  businessType: BusinessType;
  barangay: string;
  address: string;
  memberSince: number;
  tagline: string;
  description: string;
  products: string[];
  phone: string | null;
  email: string | null;
  website: string | null;
  facebook: string | null;
  logoUrl: string | null;
  /** Member-to-member perk / discount, if offered */
  perk: string | null;
  featured: boolean;
  isPlaceholder: boolean;
}

export type AffiliateType = 'Local Government' | 'Government Agency' | 'Financial Institution' | 'Academe' | 'Industry Association' | 'Civic';

export interface Affiliate {
  id: string;
  name: string;
  shortName: string;
  type: AffiliateType;
  partnershipRole: string;
  memberBenefits: string[];
  website: string | null;
  isPlaceholder: boolean;
}

/* ── Events ──────────────────────────────────────────── */

export type EventStatus = 'upcoming' | 'past';

export interface Speaker {
  name: string;
  role: string;
}

export interface AgendaItem {
  time: string;
  item: string;
}

export interface ChamberEvent {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  status: EventStatus;
  /** ISO date when known */
  date: string | null;
  dateLabel: string;
  timeLabel?: string;
  venue: string;
  address?: string;
  description: string;
  speakers: Speaker[];
  agenda: AgendaItem[];
  /** PHP; 0 = free */
  memberRate: number;
  guestRate: number;
  capacity: number | null;
  slotsRemaining: number | null;
  allowGroup: boolean;
  posterUrl?: string;
  /** Landscape event photo for cards and headers (real or placeholder). */
  photoUrl?: string | null;
  partners?: string[];
  tags: string[];
  highlight?: string;
  isPlaceholder: boolean;
}

/* ── Content ─────────────────────────────────────────── */

export type ArticleCategory = 'LGU & Ordinances' | 'Tax & BIR' | 'Press Release' | 'Event Recap';

export interface Article {
  slug: string;
  title: string;
  category: ArticleCategory;
  /** ISO date; null when not yet confirmed */
  date: string | null;
  author: string;
  excerpt: string;
  body: string[];
  coverUrl: string | null;
  isPlaceholder: boolean;
}

export type ResourceCategory = 'Membership' | 'Sponsorship' | 'Business Guides' | 'Seminar Materials';

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  fileType: 'PDF' | 'DOCX' | 'PPTX';
  size: string;
  access: 'public' | 'members';
  updated: string;
  isPlaceholder: boolean;
}

export type AlbumCategory = 'Networking Nights' | 'Induction Ceremonies' | 'Outreach' | 'Seminars';

export interface Photo {
  src: string | null;
  caption: string;
}

export interface Album {
  id: string;
  title: string;
  category: AlbumCategory;
  date: string | null;
  coverUrl: string | null;
  photos: Photo[];
  isPlaceholder: boolean;
}

export interface Inquiry {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/* ── Registration, payments, tickets ─────────────────── */

/** The core contact details collected everywhere. */
export interface RegistrantDetails {
  firstName: string;
  lastName: string;
  contactNumber: string;
  email: string;
}

export type RegistrantField = keyof RegistrantDetails;
export type RegistrantErrors = Partial<Record<RegistrantField, string>>;

/** Captured at checkout so the treasurer can issue a BIR-compliant OR / invoice. */
export interface BillingDetails {
  businessName: string;
  businessAddress: string;
  tin: string;
}

export type BillingField = keyof BillingDetails;

export type PaymentMethodId = 'gcash' | 'maya' | 'qrph' | 'card' | 'bank' | 'manual';

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  note: string;
  group: 'online' | 'manual';
}

export interface BankAccount {
  bank: string;
  accountName: string;
  accountNumber: string;
  isPlaceholder: boolean;
}

export type PaymentStatus = 'PAID' | 'PENDING_VERIFICATION' | 'FAILED';

export interface LineItem {
  label: string;
  quantity: number;
  unitPrice: number;
}

export interface PaymentRecord {
  id: string;
  receiptNo: string;
  date: string;
  description: string;
  items: LineItem[];
  total: number;
  method: PaymentMethodId;
  status: PaymentStatus;
  billing: BillingDetails;
  payer: RegistrantDetails;
  orIssued: boolean;
  /** Official Receipt number recorded by the Treasurer/admin. */
  orNumber?: string | null;
  /** What the payment was for — lets the admin apply its effects. */
  context?: PaymentContext;
  /** Why a manual payment was rejected. */
  rejectReason?: string | null;
}

export type PaymentContext =
  | { kind: 'dues'; accountId: string }
  | { kind: 'event'; eventId: string; registrationRef: string; accountId: string | null };

export type TicketStatus = 'VALID' | 'PENDING_PAYMENT' | 'USED';

export interface Ticket {
  id: string;
  code: string;
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
  rate: 'Member' | 'Guest';
  status: TicketStatus;
}

export interface Attendee {
  name: string;
  email: string;
}

export interface EventRegistration {
  reference: string;
  eventId: string;
  registrant: RegistrantDetails;
  tickets: Ticket[];
  payment: PaymentRecord | null;
  submittedAt: string;
}

export interface MembershipApplication {
  id: string;
  /** Linked portal account, once one exists. */
  accountId: string | null;
  reference: string;
  applicant: RegistrantDetails;
  businessName: string;
  tierId: TierId;
  documents: { id: RequiredDocumentId; fileName: string; size: number }[];
  status: MembershipStatus;
  submittedAt: string;
  paymentToken: string | null;
  reviewNote?: string | null;
  reviewedAt?: string | null;
}

/* ── Member accounts (portal) ────────────────────────── */

export interface MemberAccount {
  id: string;
  person: RegistrantDetails;
  memberId: string | null;
  businessName: string;
  memberSlug: string | null;
  tierId: TierId;
  status: MembershipStatus;
  memberSince: number | null;
  expiresOn: string | null;
  applicationRef: string;
  paymentToken: string | null;
  registrations: { eventId: string; tickets: Ticket[]; attended: boolean }[];
  payments: PaymentRecord[];
}

export interface DemoLogin {
  accountId: string;
  label: string;
  email: string;
  status: MembershipStatus;
}

/* ── Admin ───────────────────────────────────────────── */

export interface AdminUser {
  name: string;
  email: string;
}

export type ActivityKind = 'application' | 'payment' | 'member' | 'event' | 'content';

export interface ActivityItem {
  id: string;
  at: string;
  kind: ActivityKind;
  text: string;
}

/** A payment as the admin sees it: the record plus who it belongs to. */
export interface AdminPayment extends PaymentRecord {
  accountName: string | null;
  eventTitle: string | null;
}

/** A directory listing and/or a portal account (either can be missing). */
export interface AdminMemberRow {
  key: string;
  member: Member | null;
  account: MemberAccount | null;
}

export interface AdminEventSummary {
  event: ChamberEvent;
  ticketsSold: number;
  checkedIn: number;
  collected: number;
}

export interface AdminAttendee extends Ticket {
  registrationRef: string;
  buyer: string;
  buyerEmail: string;
  paid: boolean;
}

export interface CheckInResult {
  ok: boolean;
  message: string;
  ticket: AdminAttendee | null;
}

export interface AdminDashboard {
  pendingApplications: number;
  paymentsToVerify: number;
  orsToIssue: number;
  activeMembers: number;
  expiringSoon: number;
  upcomingEvents: number;
  ticketsSold: number;
  collectedThisMonth: number;
  activity: ActivityItem[];
}
