/**
 * MODEL — API service.
 *
 * Every function is framework-agnostic. Today they resolve mock data (with a
 * small in-memory "database" so demo actions persist for the session). When
 * the Node.js backend is ready, replace each body with a `request()` call —
 * ViewModels and Views don't change.
 *
 * Payments are stubbed. Real gateway calls (PayMongo / Xendit / Dragonpay)
 * must run server-side; the browser should only receive a checkout URL.
 */
import * as data from './mockData';
import type {
  Affiliate,
  Album,
  Article,
  Attendee,
  BankAccount,
  BillingDetails,
  ChamberEvent,
  Committee,
  DemoLogin,
  EventRegistration,
  Inquiry,
  LineItem,
  Member,
  MemberAccount,
  MembershipApplication,
  MembershipTier,
  Milestone,
  NavGroup,
  Officer,
  OrgStatement,
  PaymentMethod,
  PaymentMethodId,
  PaymentRecord,
  Pillar,
  RegistrantDetails,
  RequiredDocument,
  RequiredDocumentId,
  Resource,
  SealPart,
  SiteConfig,
  Stat,
  Supporter,
  Ticket,
  TierId,
} from './types';

export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';

const delay = <T>(value: T, ms = 350): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

/** Thin fetch wrapper for when the backend exists. */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}

/* ── Read cache ──────────────────────────────────────────
 * Several sections of one page may call the same ViewModel (per the
 * MVVM standard each section reads its own data). Caching the request
 * promise here means the data is fetched once and shared. Framework-
 * agnostic: no React in this layer.
 */
const cache = new Map<string, Promise<unknown>>();
const cached =
  <T>(key: string, fn: () => Promise<T>) =>
  (): Promise<T> => {
    if (!cache.has(key)) cache.set(key, fn().catch((e) => { cache.delete(key); throw e; }));
    return cache.get(key) as Promise<T>;
  };
/** Drop cached reads after data changes (e.g. a profile edit). */
export const invalidateCache = (...keys: string[]) => keys.forEach((k) => cache.delete(k));

const code = (len = 4) => Math.random().toString(36).toUpperCase().slice(2, 2 + len).padEnd(len, 'X');
const makeReference = (prefix: string) => `${prefix}-${new Date().getFullYear()}-${code(5)}`;
const today = () => new Date().toISOString().slice(0, 10);

/* ── Mock "database" (accounts change when members pay, edit profiles, register) ── */

const DB_KEY = 'pcci.mockdb.v1';
interface MockDb {
  accounts: MemberAccount[];
  members: Member[];
}
const loadDb = (): MockDb => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as MockDb;
  } catch {
    /* storage unavailable */
  }
  return { accounts: structuredClone(data.accounts), members: structuredClone(data.members) };
};
const db: MockDb = loadDb();
const saveDb = () => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* storage unavailable */
  }
};
/** Reset demo data (used by the login page). */
export const resetDemoData = () => {
  db.accounts = structuredClone(data.accounts);
  db.members = structuredClone(data.members);
  saveDb();
  invalidateCache('members');
};

/* ── Site ────────────────────────────────────────────── */

export const getNavGroups = (): NavGroup[] => data.navGroups;
export const getSiteConfig = (): SiteConfig => data.siteConfig;
export const fetchStats = cached('stats', (): Promise<Stat[]> => delay(data.stats, 150));

/* ── About ───────────────────────────────────────────── */

export const fetchPillars = cached('pillars', (): Promise<Pillar[]> => delay(data.pillars, 150));
export const fetchOrgStatement = cached('org', (): Promise<OrgStatement> => delay(data.orgStatement, 150));
export const fetchSealParts = cached('seal', (): Promise<SealPart[]> => delay(data.sealParts, 150));
export const fetchMilestones = cached('milestones', (): Promise<Milestone[]> => delay(data.milestones, 150));
export const fetchOfficers = cached('officers', (): Promise<Officer[]> => delay(data.officers, 250));
export const fetchCommittees = cached('committees', (): Promise<Committee[]> => delay(data.committees, 250));
export const fetchSupporters = cached('supporters', (): Promise<Supporter[]> => delay(data.supporters, 150));

/* ── Directories ─────────────────────────────────────── */

export const fetchMembers = cached('members', (): Promise<Member[]> => delay(db.members, 450));
export const fetchMemberBySlug = async (slug: string): Promise<Member | null> =>
  delay(db.members.find((m) => m.slug === slug) ?? null, 300);
export const fetchAffiliates = cached('affiliates', (): Promise<Affiliate[]> => delay(data.affiliates, 400));

/* ── Events ──────────────────────────────────────────── */

export const fetchEvents = cached('events', (): Promise<ChamberEvent[]> => delay(data.events, 350));
export const fetchEventBySlug = async (slug: string): Promise<ChamberEvent | null> =>
  delay(data.events.find((e) => e.slug === slug) ?? null, 300);
export const getEventById = (id: string): ChamberEvent | undefined => data.events.find((e) => e.id === id);

/* ── Content ─────────────────────────────────────────── */

export const fetchArticles = cached('articles', (): Promise<Article[]> =>
  delay([...data.articles].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')), 350));
export const fetchArticleBySlug = async (slug: string): Promise<Article | null> =>
  delay(data.articles.find((a) => a.slug === slug) ?? null, 250);
export const fetchResources = cached('resources', (): Promise<Resource[]> => delay(data.resources, 350));
export const fetchAlbums = cached('albums', (): Promise<Album[]> => delay(data.albums, 350));

/** Returns a download URL, or a reason it can't be downloaded. */
export const requestResourceDownload = async (
  resourceId: string,
  account: MemberAccount | null,
): Promise<{ ok: boolean; message: string; url?: string }> => {
  const r = data.resources.find((x) => x.id === resourceId);
  if (!r) return delay({ ok: false, message: 'File not found.' });
  if (r.access === 'members' && account?.status !== 'ACTIVE')
    return delay({ ok: false, message: 'This file is for active members. Please log in to download.' });
  if (r.isPlaceholder) return delay({ ok: false, message: 'This file will be available once the Secretariat uploads it.' });
  return delay({ ok: true, message: 'Download started.', url: `/files/${r.id}` });
};

export const submitInquiry = async (inquiry: Inquiry): Promise<{ reference: string }> => {
  void inquiry;
  return delay({ reference: makeReference('INQ') }, 700);
};

/* ── Membership application ──────────────────────────── */

export const fetchMembershipTiers = cached('tiers', (): Promise<MembershipTier[]> => delay(data.membershipTiers, 150));
export const getMembershipTiers = (): MembershipTier[] => data.membershipTiers;
export const getRequiredDocuments = (): RequiredDocument[] => data.requiredDocuments;

export const submitMembershipApplication = async (
  applicant: RegistrantDetails,
  businessName: string,
  tierId: TierId,
  documents: { id: RequiredDocumentId; file: File }[],
): Promise<MembershipApplication> =>
  // Real API: multipart upload of the documents; status starts at PENDING_REVIEW.
  delay(
    {
      reference: makeReference('NM-APP'),
      applicant,
      businessName,
      tierId,
      documents: documents.map((d) => ({ id: d.id, fileName: d.file.name, size: d.file.size })),
      status: 'PENDING_REVIEW' as const,
      submittedAt: new Date().toISOString(),
      paymentToken: null,
    },
    900,
  );

/* ── Payments ────────────────────────────────────────── */

export const fetchPaymentMethods = (): Promise<PaymentMethod[]> => delay(data.paymentMethods, 0);
export const getBankAccount = (): BankAccount => data.bankAccount;

export interface PaymentRequest {
  description: string;
  items: LineItem[];
  method: PaymentMethodId;
  billing: BillingDetails;
  payer: RegistrantDetails;
  /** Proof of payment for manual bank deposit / check */
  proof?: File | null;
}

export const processPayment = async (req: PaymentRequest): Promise<PaymentRecord> => {
  const total = req.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  return delay(
    {
      id: `pay-${code(6)}`,
      receiptNo: makeReference('PR'),
      date: today(),
      description: req.description,
      items: req.items,
      total,
      method: req.method,
      status: req.method === 'manual' ? ('PENDING_VERIFICATION' as const) : ('PAID' as const),
      billing: req.billing,
      payer: req.payer,
      orIssued: false,
    },
    1300,
  );
};

/* ── Event registration ──────────────────────────────── */

export const registerForEvent = async (params: {
  event: ChamberEvent;
  registrant: RegistrantDetails;
  attendees: Attendee[];
  rate: 'Member' | 'Guest';
  payment: PaymentRecord | null;
  accountId: string | null;
}): Promise<EventRegistration> => {
  const { event, registrant, attendees, rate, payment, accountId } = params;
  const pending = payment?.status === 'PENDING_VERIFICATION';
  const tickets: Ticket[] = attendees.map((a, i) => ({
    id: `t-${code(6)}`,
    code: `EV-${event.id.split('-')[1]?.toUpperCase().slice(0, 4) ?? 'PCCI'}-${code(4)}`,
    eventId: event.id,
    attendeeName: a.name || `${registrant.firstName} ${registrant.lastName}`,
    attendeeEmail: a.email || (i === 0 ? registrant.email : ''),
    rate,
    status: pending ? 'PENDING_PAYMENT' : 'VALID',
  }));
  const reg: EventRegistration = {
    reference: makeReference('EV'),
    eventId: event.id,
    registrant,
    tickets,
    payment,
    submittedAt: new Date().toISOString(),
  };
  const acc = accountId ? db.accounts.find((a) => a.id === accountId) : null;
  if (acc) {
    acc.registrations.unshift({ eventId: event.id, tickets, attended: false });
    if (payment) acc.payments.unshift(payment);
    saveDb();
  }
  return delay(reg, 600);
};

/* ── Auth (mock) ─────────────────────────────────────── */

export const getDemoLogins = (): DemoLogin[] => data.demoLogins;
export const getAccountById = (id: string): MemberAccount | null => structuredClone(db.accounts.find((a) => a.id === id) ?? null);

export const login = async (email: string, password: string): Promise<MemberAccount> => {
  const acc = db.accounts.find((a) => a.person.email.toLowerCase() === email.trim().toLowerCase());
  if (!acc || password.length < 4) {
    await delay(null, 600);
    throw new Error('Incorrect email or password.');
  }
  return delay(acc, 600);
};

/* ── Member portal ───────────────────────────────────── */

export const fetchAccount = async (id: string): Promise<MemberAccount | null> => delay(db.accounts.find((a) => a.id === id) ?? null, 250);

export const updateMemberProfile = async (slug: string, patch: Partial<Member>): Promise<Member> => {
  const mem = db.members.find((m) => m.slug === slug);
  if (!mem) throw new Error('Profile not found');
  Object.assign(mem, patch);
  saveDb();
  invalidateCache('members');
  return delay(mem, 700);
};

/** Pays new-member or renewal dues; activates / extends the membership. */
export const recordDuesPayment = async (accountId: string, payment: PaymentRecord): Promise<MemberAccount> => {
  const acc = db.accounts.find((a) => a.id === accountId);
  if (!acc) throw new Error('Account not found');
  acc.payments.unshift(payment);
  if (payment.status === 'PAID') {
    const base = acc.expiresOn && acc.status === 'ACTIVE' ? new Date(acc.expiresOn) : new Date();
    base.setFullYear(base.getFullYear() + 1);
    acc.expiresOn = base.toISOString().slice(0, 10);
    if (acc.status !== 'ACTIVE') {
      acc.status = 'ACTIVE';
      acc.memberSince = acc.memberSince ?? new Date().getFullYear();
      acc.memberId = acc.memberId ?? `PCCI-NM-${new Date().getFullYear()}-${code(4)}`;
    }
    acc.paymentToken = null;
  }
  saveDb();
  return delay(acc, 300);
};

export const fetchPaymentLink = async (token: string): Promise<{ account: MemberAccount; tier: MembershipTier } | null> => {
  const account = db.accounts.find((a) => a.paymentToken === token && a.status === 'APPROVED_FOR_PAYMENT');
  if (!account) return delay(null, 400);
  const tier = data.membershipTiers.find((t) => t.id === account.tierId)!;
  return delay({ account, tier }, 400);
};
