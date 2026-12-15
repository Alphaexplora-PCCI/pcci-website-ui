/**
 * MODEL, shared TypeScript types.
 * No React in this layer. Shapes mirror what the Node.js API returns
 * (pcci-backend-v1). Ids are UUIDs.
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
  sortOrder?: number;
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

/** TERMINATED: ended by the chamber (Admin › Members › Terminate); can be reinstated. */
export type MembershipStatus = 'PENDING_REVIEW' | 'APPROVED_FOR_PAYMENT' | 'ACTIVE' | 'EXPIRED' | 'REJECTED' | 'TERMINATED';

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

/** A PSIC section name (see content/industries.ts); older listings may still hold a free-text value. */
export type Industry = string;

export type BusinessType = 'B2B' | 'B2C' | 'B2B & B2C';

export interface Member {
  id: string;
  slug: string;
  businessName: string;
  industry: Industry;
  /** What the business does, when the industry is "Other service activities". */
  industryOther?: string | null;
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
  /** Kept out of the public directory (membership terminated). Admin only. */
  hidden?: boolean;
  isPlaceholder: boolean;
}

/** The starting types; the Secretariat can add new ones. */
export type AffiliateType = string;

export interface Affiliate {
  id: string;
  name: string;
  shortName: string;
  type: AffiliateType;
  partnershipRole: string;
  memberBenefits: string[];
  website: string | null;
  /** Optional contact details shown on the Affiliates page. */
  contactNumber?: string;
  email?: string;
  sortOrder?: number;
  isPlaceholder: boolean;
}

/* ── Events ──────────────────────────────────────────── */

export type EventStatus = 'upcoming' | 'past';

/** public: listed on the website's Events page. members: only active PCCI members see it (Member Portal) and they RSVP. */
export type EventVisibility = 'public' | 'members';

export type RsvpResponse = 'attending' | 'declined';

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
  /** "HH:MM" (Manila). Door check-in opens 2 hours before the start. */
  startTime?: string | null;
  endTime?: string | null;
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
  visibility: EventVisibility;
  /** Only seen in the admin until published. */
  isDraft: boolean;
  /** Public events: registration paused by the Secretariat. */
  salesPaused: boolean;
  cancelled: boolean;
  cancelReason: string | null;
  /** Admin housekeeping only; the website is unaffected. */
  archived: boolean;
  /** Members-only: last day to RSVP (YYYY-MM-DD). */
  rsvpDeadline: string | null;
  /** Venue rules, dress code… (members-only: shown after an "attending" RSVP). */
  guidelines: string | null;
  /** Extra event photos. */
  photos: string[];
  /** Admin only: when RSVP reminders were last emailed. */
  lastReminderAt?: string | null;
}

/** The signed-in member's answer to a members-only event. */
export interface MyRsvp {
  response: RsvpResponse;
  respondedAt: string;
  /** The free ticket issued when attending. */
  ticketCode: string | null;
}

/** A members-only event as one member sees it. Venue, agenda and guidelines are withheld until they RSVP "attending". */
export interface MemberEventView extends ChamberEvent {
  myRsvp: MyRsvp | null;
  rsvpOpen: boolean;
  detailsHidden: boolean;
}

/* ── Content ─────────────────────────────────────────── */

/** The usual categories; the Secretariat can add more. */
export type ArticleCategory = 'LGU & Ordinances' | 'Tax & BIR' | 'Press Release' | 'Event Recap' | (string & {});

export interface Article {
  id: string;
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

/** The starting categories; the Secretariat can add new ones. */
export type ResourceCategory = string;

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  /** Filled in from the uploaded PDF. */
  fileType: string;
  size: string;
  access: 'public' | 'members';
  updated: string;
  /** A file has been uploaded for this resource. */
  hasFile?: boolean;
  isPlaceholder: boolean;
}

/** The usual categories; the Secretariat can add more. */
export type AlbumCategory = 'Networking Nights' | 'Induction Ceremonies' | 'Outreach' | 'Seminars' | (string & {});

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

/** BIR Sales/Service Invoice details on older payments. The website no longer collects them, so new payments have them empty. */
export interface BillingDetails {
  requested: boolean;
  businessName: string;
  businessAddress: string;
  tin: string;
}

/** How people can pay now: online, through the payment gateway (PayMongo). */
export type OnlinePaymentMethodId = 'gcash' | 'maya' | 'qrph' | 'card' | 'bank';
/** `manual` (bank deposit / check) is discontinued; it only appears on payments made that way before. */
export type PaymentMethodId = OnlinePaymentMethodId | 'manual';

export interface PaymentMethod {
  id: OnlinePaymentMethodId;
  label: string;
  note: string;
}

export type PaymentStatus = 'PAID' | 'FAILED';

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
  /** The payer asked for a BIR Sales/Service Invoice. The TIN comes masked (XXX-XXX-000-000) outside the admin. */
  invoiceRequested?: boolean;
  billing: BillingDetails;
  payer: RegistrantDetails;
  orIssued: boolean;
  /** Official Receipt number recorded by the Treasurer/admin. */
  orNumber?: string | null;
  /** What the payment was for, lets the admin apply its effects. */
  context?: PaymentContext;
  /** Why a payment failed. */
  rejectReason?: string | null;
  /** Log: when it was recorded, when the OR / invoice number was recorded. */
  createdAt?: string;
  orIssuedAt?: string | null;
}

export type PaymentContext =
  | { kind: 'dues'; accountId: string | null }
  | { kind: 'event'; eventId: string | null; registrationRef: string | null; accountId: string | null };

export type TicketStatus = 'VALID' | 'USED' | 'CANCELLED';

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
  /** `id` is the document type; `documentId` opens the uploaded file. */
  documents: { id: RequiredDocumentId; documentId?: string; fileName: string; size: number }[];
  status: MembershipStatus;
  submittedAt: string;
  paymentToken: string | null;
  reviewNote?: string | null;
  reviewedAt?: string | null;
}

/* ── Member accounts (portal) ────────────────────────── */

export type PortalEventSummary = Pick<ChamberEvent, 'id' | 'slug' | 'title' | 'status' | 'date' | 'dateLabel' | 'timeLabel' | 'venue' | 'address' | 'photoUrl' | 'partners' | 'visibility' | 'cancelled'>;

export interface MemberAccount {
  id: string;
  person: RegistrantDetails;
  memberId: string | null;
  businessName: string;
  /** From the directory listing (autofills invoice details). */
  businessAddress?: string;
  memberSlug: string | null;
  tierId: TierId;
  status: MembershipStatus;
  memberSince: number | null;
  expiresOn: string | null;
  applicationRef: string;
  paymentToken: string | null;
  /** `event`: what the portal shows about it (sent with the account, so no event list is needed). */
  registrations: { reference?: string; eventId: string; event?: PortalEventSummary; tickets: Ticket[]; attended: boolean }[];
  payments: PaymentRecord[];
  /** False until the member sets a password (when paying the first dues). */
  hasPassword?: boolean;
  /** The latest request to change the login email (the Secretariat approves it). */
  emailChange?: { status: EmailChangeStatus; newEmail: string; reason: string | null; createdAt: string; decidedAt: string | null } | null;
}

export type EmailChangeStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** Admin › Email changes: one request. */
export interface EmailChangeRequest {
  id: string;
  status: EmailChangeStatus;
  oldEmail: string;
  newEmail: string;
  reason: string | null;
  createdAt: string;
  decidedAt: string | null;
  account: { id: string; name: string; businessName: string; memberId: string | null; currentEmail: string };
}

/* ── Admin ───────────────────────────────────────────── */

export interface AdminUser {
  id?: string;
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

/** The portal-account summary shown in the admin member roster. */
export interface AdminRosterAccount {
  id: string;
  person: RegistrantDetails;
  memberId: string | null;
  businessName: string;
  tierId: TierId;
  status: MembershipStatus;
  memberSince: number | null;
  expiresOn: string | null;
  daysToExpiry: number | null;
  /** When the chamber terminated the membership (ISO), if it did. */
  terminatedAt?: string | null;
}

/** A directory listing and/or a portal account (either can be missing). */
export interface AdminMemberRow {
  key: string;
  member: Member | null;
  account: AdminRosterAccount | null;
}

/** Where an event sits in the admin's lists. */
export type EventPhase = 'upcoming' | 'draft' | 'past' | 'cancelled' | 'archived';

/** When door check-in is open: from 2 hours before the start to the end of the event day. */
export interface CheckInWindow {
  opensAt: string | null;
  closesAt: string | null;
  open: boolean;
}

export interface AdminEventSummary {
  event: ChamberEvent;
  checkIn?: CheckInWindow;
  /** Live tickets (cancelled ones not counted). */
  ticketsSold: number;
  checkedIn: number;
  collected: number;
  /** Members-only events: who answered. */
  rsvp?: { attending: number; declined: number; pending?: number } | null;
}

/** An event whose door check-in is open right now (admin "Happening now" bar). */
export interface HappeningNowEvent {
  event: ChamberEvent;
  checkIn: CheckInWindow;
  ticketsSold: number;
  checkedIn: number;
}

/** One event's figures for its admin page: sales, revenue, capacity, attendance, RSVPs. */
export interface AdminEventDetail extends AdminEventSummary {
  cancelledTickets: number;
  byRate: { Member: number; Guest: number };
  /** Tickets per day (Manila), up to the last 60 days. */
  salesByDay: { date: string; tickets: number }[];
  rsvp: { attending: number; declined: number; pending: number } | null;
  rsvpOpen: boolean;
}

export interface AdminAttendee extends Ticket {
  registrationId?: string;
  registrationRef: string;
  buyer: string;
  buyerEmail: string;
  paid: boolean;
  checkedInAt?: string | null;
  /** Issued by a member's RSVP (members-only events). */
  fromRsvp?: boolean;
}

/** One line of a members-only event's RSVP manager. */
export interface AdminRsvpEntry {
  id: string;
  accountId: string;
  name: string;
  email: string;
  businessName: string;
  memberId: string | null;
  response: RsvpResponse | 'pending';
  respondedAt: string | null;
  ticketCode: string | null;
  checkedIn: boolean;
}

export interface CheckInResult {
  ok: boolean;
  message: string;
  ticket: AdminAttendee | null;
}

/** What the admin dashboard shows, computed by the API. */
export interface AdminDashboard {
  pendingApplications: number;
  approvedAwaitingPayment: number;
  orsToIssue: number;
  /** Listings in the directory. */
  activeMembers: number;
  activeAccounts: number;
  renewalsDue: number;
  upcomingEvents: number;
  ticketsSold: number;
  collectedThisMonth: number;
  collectedLastMonth: number;
  /** "YYYY-MM" of last month. */
  lastMonth: string;
  /** The first few names in each "Needs your attention" group. */
  attention: {
    applications: { id: string; label: string; detail: string }[];
    receipts: { id: string; label: string; amount: number }[];
    renewals: { id: string; label: string; expired: boolean; expiresOn: string | null; daysLeft: number | null }[];
  };
  nextEvent: AdminEventSummary | null;
  upcoming: { id: string; title: string; date: string | null }[];
  activity: ActivityItem[];
  asOf: string;
}

export type ContentSection = 'events' | 'news' | 'resources' | 'gallery' | 'officers' | 'affiliates';

/** One match from the admin's search across all website content. */
export interface ContentSearchHit {
  section: ContentSection;
  /** The item's id, what the edit screen opens. */
  key: string;
  /** Articles only: the public web address. */
  slug?: string;
  title: string;
  /** Which field matched best, e.g. "Description", "Photo caption". */
  field: string;
  /** The matching text, trimmed around the first match. */
  snippet: string;
  /** The item is shown with a "Sample" badge on the website. */
  isSample: boolean;
}
