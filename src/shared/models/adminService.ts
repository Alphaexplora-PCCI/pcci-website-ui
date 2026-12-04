/**
 * MODEL — admin (Secretariat) service. Same rules as apiService: async,
 * no React, swappable for real Node.js endpoints. Reads and writes the
 * shared mock database, so admin changes show on the public site and in
 * the Member Portal.
 */
import * as data from './mockData';
import { applyDuesToAccount, code, db, delay, invalidateCache, logActivity, saveDb, today } from './mockDb';
import { daysUntil } from '../utils/format';
import type {
  AdminAttendee,
  AdminDashboard,
  AdminEventSummary,
  AdminMemberRow,
  AdminPayment,
  AdminUser,
  Affiliate,
  Album,
  Article,
  ChamberEvent,
  CheckInResult,
  Member,
  MemberAccount,
  MembershipApplication,
  Officer,
  PaymentRecord,
  Resource,
  Ticket,
} from './types';

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const tierName = (id: string) => data.membershipTiers.find((t) => t.id === id)?.name ?? id;

/* ── Auth (mock) ─────────────────────────────────────── */

export const getDemoAdmin = (): AdminUser => data.demoAdmin;

export const adminLogin = async (email: string, password: string): Promise<AdminUser> => {
  if (email.trim().toLowerCase() !== data.demoAdmin.email || password.length < 4) {
    await delay(null, 500);
    throw new Error('Incorrect email or password.');
  }
  return delay(data.demoAdmin, 500);
};

/* ── Lookups across the copies of a record ───────────────
 * A payment or ticket lives in the registration list and, for members, in
 * their portal account too. Every change is applied to all copies.
 */
const paymentCopies = (id: string): PaymentRecord[] => [
  ...db.accounts.flatMap((a) => a.payments.filter((p) => p.id === id)),
  ...db.registrations.flatMap((r) => (r.payment?.id === id ? [r.payment] : [])),
];

const ticketCopies = (id: string): Ticket[] => [
  ...db.registrations.flatMap((r) => r.tickets.filter((t) => t.id === id)),
  ...db.accounts.flatMap((a) => a.registrations.flatMap((r) => r.tickets.filter((t) => t.id === id))),
];

const allPayments = (): AdminPayment[] => {
  const seen = new Map<string, AdminPayment>();
  const add = (p: PaymentRecord, accountName: string | null) => {
    if (seen.has(p.id)) return;
    const ctx = p.context;
    const eventTitle = ctx?.kind === 'event' ? (db.events.find((e) => e.id === ctx.eventId)?.title ?? null) : null;
    const accId = ctx?.accountId ?? null;
    const name = accountName ?? (accId ? (db.accounts.find((a) => a.id === accId)?.businessName ?? null) : null);
    seen.set(p.id, { ...p, accountName: name, eventTitle });
  };
  db.accounts.forEach((a) => a.payments.forEach((p) => add(p, a.businessName)));
  db.registrations.forEach((r) => r.payment && add(r.payment, null));
  return [...seen.values()].sort((a, b) => b.date.localeCompare(a.date));
};

const attendeesFor = (eventId: string): AdminAttendee[] => {
  const seen = new Map<string, AdminAttendee>();
  db.registrations
    .filter((r) => r.eventId === eventId)
    .forEach((r) =>
      r.tickets.forEach((t) => {
        if (seen.has(t.id)) return;
        seen.set(t.id, {
          ...t,
          registrationRef: r.reference,
          buyer: `${r.registrant.firstName} ${r.registrant.lastName}`,
          buyerEmail: r.registrant.email,
          paid: !r.payment || r.payment.status === 'PAID',
        });
      }),
    );
  // Portal registrations made before the shared list existed.
  db.accounts.forEach((a) =>
    a.registrations
      .filter((r) => r.eventId === eventId)
      .forEach((r) =>
        r.tickets.forEach((t) => {
          if (seen.has(t.id)) return;
          seen.set(t.id, {
            ...t,
            registrationRef: '—',
            buyer: `${a.person.firstName} ${a.person.lastName}`,
            buyerEmail: a.person.email,
            paid: t.status !== 'PENDING_PAYMENT',
          });
        }),
      ),
  );
  return [...seen.values()];
};

/* ── Dashboard ───────────────────────────────────────── */

export const fetchAdminDashboard = async (): Promise<AdminDashboard> => {
  const payments = allPayments();
  const month = today().slice(0, 7);
  const upcoming = db.events.filter((e) => e.status === 'upcoming');
  return delay(
    {
      pendingApplications: db.applications.filter((a) => a.status === 'PENDING_REVIEW').length,
      paymentsToVerify: payments.filter((p) => p.status === 'PENDING_VERIFICATION').length,
      orsToIssue: payments.filter((p) => p.status === 'PAID' && !p.orIssued).length,
      activeMembers: db.members.length,
      expiringSoon: db.accounts.filter((a) => a.status === 'ACTIVE' && (daysUntil(a.expiresOn) ?? 99) <= 30).length,
      upcomingEvents: upcoming.length,
      ticketsSold: upcoming.reduce((s, e) => s + attendeesFor(e.id).length, 0),
      collectedThisMonth: payments.filter((p) => p.status === 'PAID' && p.date.startsWith(month)).reduce((s, p) => s + p.total, 0),
      activity: [...db.activity].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12),
    },
    300,
  );
};

/** Counts for the sidebar badges (synchronous, cheap). */
export const getAdminCounts = () => ({
  applications: db.applications.filter((a) => a.status === 'PENDING_REVIEW').length,
  payments: allPayments().filter((p) => p.status === 'PENDING_VERIFICATION' || (p.status === 'PAID' && !p.orIssued)).length,
});

/* ── Applications ────────────────────────────────────── */

export const fetchApplications = async (): Promise<MembershipApplication[]> =>
  delay([...db.applications].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)), 300);

export const approveApplication = async (id: string, note: string): Promise<{ application: MembershipApplication; paymentLink: string }> => {
  const app = db.applications.find((a) => a.id === id);
  if (!app) throw new Error('Application not found');
  const token = `pay-${code(8).toLowerCase()}`;
  app.status = 'APPROVED_FOR_PAYMENT';
  app.paymentToken = token;
  app.reviewNote = note.trim() || null;
  app.reviewedAt = new Date().toISOString();
  let acc = app.accountId ? db.accounts.find((a) => a.id === app.accountId) : undefined;
  if (!acc) {
    acc = {
      id: `acc-${code(6).toLowerCase()}`,
      person: app.applicant,
      memberId: null,
      businessName: app.businessName,
      memberSlug: null,
      tierId: app.tierId,
      status: 'APPROVED_FOR_PAYMENT',
      memberSince: null,
      expiresOn: null,
      applicationRef: app.reference,
      paymentToken: token,
      registrations: [],
      payments: [],
    } satisfies MemberAccount;
    db.accounts.push(acc);
    app.accountId = acc.id;
  }
  acc.status = 'APPROVED_FOR_PAYMENT';
  acc.paymentToken = token;
  logActivity('application', `${app.businessName} approved — payment link sent to ${app.applicant.email}.`);
  saveDb();
  return delay({ application: app, paymentLink: `/pay/${token}` }, 500);
};

export const rejectApplication = async (id: string, reason: string): Promise<MembershipApplication> => {
  const app = db.applications.find((a) => a.id === id);
  if (!app) throw new Error('Application not found');
  if (reason.trim().length < 5) throw new Error('Give the applicant a reason.');
  app.status = 'REJECTED';
  app.paymentToken = null;
  app.reviewNote = reason.trim();
  app.reviewedAt = new Date().toISOString();
  const acc = app.accountId ? db.accounts.find((a) => a.id === app.accountId) : undefined;
  if (acc) {
    acc.status = 'REJECTED';
    acc.paymentToken = null;
  }
  logActivity('application', `${app.businessName}’s application was not approved.`);
  saveDb();
  return delay(app, 500);
};

/* ── Payments & Official Receipts ────────────────────── */

export const fetchAllPayments = async (): Promise<AdminPayment[]> => delay(allPayments(), 300);

export const verifyPayment = async (id: string): Promise<void> => {
  const copies = paymentCopies(id);
  const p = copies[0];
  if (!p) throw new Error('Payment not found');
  if (p.status !== 'PENDING_VERIFICATION') throw new Error('This payment is not waiting for verification.');
  copies.forEach((c) => {
    c.status = 'PAID';
    c.rejectReason = null;
  });
  const ctx = p.context;
  if (ctx?.kind === 'dues') {
    const acc = db.accounts.find((a) => a.id === ctx.accountId);
    if (acc) applyDuesToAccount(acc);
    logActivity('payment', `Deposit verified: ${acc?.businessName ?? p.billing.businessName} — annual dues.`);
  } else if (ctx?.kind === 'event') {
    const reg = db.registrations.find((r) => r.reference === ctx.registrationRef);
    reg?.tickets.forEach((t) => ticketCopies(t.id).forEach((c) => c.status === 'PENDING_PAYMENT' && (c.status = 'VALID')));
    logActivity('payment', `Deposit verified: ${p.payer.firstName} ${p.payer.lastName} — ${p.description}. Tickets are now valid.`);
  }
  saveDb();
  await delay(null, 500);
};

export const rejectPayment = async (id: string, reason: string): Promise<void> => {
  const copies = paymentCopies(id);
  if (!copies[0]) throw new Error('Payment not found');
  if (reason.trim().length < 5) throw new Error('Say why the deposit could not be matched.');
  copies.forEach((c) => {
    c.status = 'FAILED';
    c.rejectReason = reason.trim();
  });
  logActivity('payment', `Deposit not matched: ${copies[0].payer.firstName} ${copies[0].payer.lastName} — ${copies[0].description}.`);
  saveDb();
  await delay(null, 500);
};

export const issueOfficialReceipt = async (id: string, orNumber: string): Promise<void> => {
  const copies = paymentCopies(id);
  if (!copies[0]) throw new Error('Payment not found');
  if (copies[0].status !== 'PAID') throw new Error('Only paid payments get an Official Receipt.');
  const or = orNumber.trim();
  if (or.length < 3) throw new Error('Enter the OR number from the booklet.');
  if (allPayments().some((p) => p.id !== id && p.orNumber?.toLowerCase() === or.toLowerCase())) throw new Error('That OR number is already used.');
  copies.forEach((c) => {
    c.orIssued = true;
    c.orNumber = or;
  });
  logActivity('payment', `OR ${or} issued to ${copies[0].billing.businessName || `${copies[0].payer.firstName} ${copies[0].payer.lastName}`}.`);
  saveDb();
  await delay(null, 400);
};

/* ── Members ─────────────────────────────────────────── */

export const fetchAdminMembers = async (): Promise<AdminMemberRow[]> => {
  const rows: AdminMemberRow[] = db.members.map((m) => ({ key: m.id, member: m, account: db.accounts.find((a) => a.memberSlug === m.slug) ?? null }));
  db.accounts
    .filter((a) => !a.memberSlug && (a.status === 'ACTIVE' || a.status === 'EXPIRED'))
    .forEach((a) => rows.push({ key: a.id, member: null, account: a }));
  return delay(rows.sort((a, b) => (a.member?.businessName ?? a.account!.businessName).localeCompare(b.member?.businessName ?? b.account!.businessName)), 300);
};

export const setMemberFeatured = async (slug: string, featured: boolean): Promise<void> => {
  const m = db.members.find((x) => x.slug === slug);
  if (!m) throw new Error('Listing not found');
  m.featured = featured;
  logActivity('member', `${m.businessName} ${featured ? 'featured on' : 'removed from'} the home page.`);
  saveDb();
  invalidateCache('members');
  await delay(null, 300);
};

export const sendRenewalReminder = async (accountId: string): Promise<string> => {
  const acc = db.accounts.find((a) => a.id === accountId);
  if (!acc) throw new Error('Account not found');
  logActivity('member', `Renewal reminder sent to ${acc.businessName} (${acc.person.email}).`);
  saveDb();
  return delay(acc.person.email, 400);
};

/** Publish a directory listing for a newly active member. */
export const createDirectoryListing = async (accountId: string): Promise<Member> => {
  const acc = db.accounts.find((a) => a.id === accountId);
  if (!acc) throw new Error('Account not found');
  let slug = slugify(acc.businessName);
  if (db.members.some((m) => m.slug === slug)) slug = `${slug}-${code(3).toLowerCase()}`;
  const member: Member = {
    id: `mb-${code(5).toLowerCase()}`,
    slug,
    businessName: acc.businessName,
    industry: 'Services',
    businessType: 'B2B & B2C',
    barangay: 'Marikina City',
    address: '',
    memberSince: acc.memberSince ?? new Date().getFullYear(),
    tagline: tierName(acc.tierId),
    description: `${acc.businessName} is a member of PCCI New Marikina. The member can complete this listing from the Member Portal.`,
    products: [],
    phone: acc.person.contactNumber,
    email: acc.person.email,
    website: null,
    facebook: null,
    logoUrl: null,
    perk: null,
    featured: false,
    isPlaceholder: false,
  };
  db.members.push(member);
  acc.memberSlug = slug;
  logActivity('member', `${acc.businessName} listed in the members directory.`);
  saveDb();
  invalidateCache('members');
  return delay(member, 400);
};

/* ── Events, attendees, check-in ─────────────────────── */

export const fetchAdminEvents = async (): Promise<AdminEventSummary[]> =>
  delay(
    db.events.map((event) => {
      const att = attendeesFor(event.id);
      const collected = allPayments()
        .filter((p) => p.status === 'PAID' && p.context?.kind === 'event' && p.context.eventId === event.id)
        .reduce((s, p) => s + p.total, 0);
      return { event, ticketsSold: att.length, checkedIn: att.filter((t) => t.status === 'USED').length, collected };
    }),
    300,
  );

export const fetchEventAttendees = async (eventId: string): Promise<AdminAttendee[]> =>
  delay(attendeesFor(eventId).sort((a, b) => a.attendeeName.localeCompare(b.attendeeName)), 250);

export const checkInTicket = async (eventId: string, rawCode: string): Promise<CheckInResult> => {
  // QR codes on e-tickets hold the ticket code (possibly inside a URL or JSON).
  const match = rawCode.toUpperCase().match(/EV-[A-Z0-9]+-[A-Z0-9]+/);
  const ticketCode = match ? match[0] : rawCode.trim().toUpperCase();
  const t = attendeesFor(eventId).find((a) => a.code.toUpperCase() === ticketCode);
  if (!t) return delay({ ok: false, message: `No ticket ${ticketCode || ''} for this event.`.replace('  ', ' '), ticket: null }, 250);
  if (t.status === 'USED') return delay({ ok: false, message: `${t.attendeeName} is already checked in.`, ticket: t }, 250);
  if (t.status === 'PENDING_PAYMENT') return delay({ ok: false, message: `${t.attendeeName}’s payment is not verified yet.`, ticket: t }, 250);
  ticketCopies(t.id).forEach((c) => (c.status = 'USED'));
  db.accounts.forEach((a) => a.registrations.forEach((r) => r.tickets.some((x) => x.id === t.id) && (r.attended = true)));
  saveDb();
  return delay({ ok: true, message: `${t.attendeeName} checked in.`, ticket: { ...t, status: 'USED' } }, 250);
};

export const undoCheckIn = async (ticketId: string): Promise<void> => {
  ticketCopies(ticketId).forEach((c) => c.status === 'USED' && (c.status = 'VALID'));
  db.accounts.forEach((a) =>
    a.registrations.forEach((r) => r.tickets.some((x) => x.id === ticketId) && (r.attended = r.tickets.some((x) => x.status === 'USED'))),
  );
  saveDb();
  await delay(null, 200);
};

export const saveEvent = async (event: ChamberEvent): Promise<ChamberEvent> => {
  const ev: ChamberEvent = { ...event, id: event.id || `ev-${code(6).toLowerCase()}`, slug: event.slug || slugify(event.title) };
  if (db.events.some((e) => e.slug === ev.slug && e.id !== ev.id)) ev.slug = `${ev.slug}-${code(3).toLowerCase()}`;
  const i = db.events.findIndex((e) => e.id === ev.id);
  if (i >= 0) db.events[i] = ev;
  else db.events.unshift(ev);
  logActivity('event', `${i >= 0 ? 'Updated' : 'Created'} event “${ev.title}”.`);
  saveDb();
  invalidateCache('events');
  return delay(ev, 400);
};

export const deleteEvent = async (id: string): Promise<void> => {
  if (attendeesFor(id).length) throw new Error('This event has tickets. Mark it past instead of deleting it.');
  const ev = db.events.find((e) => e.id === id);
  db.events = db.events.filter((e) => e.id !== id);
  if (ev) logActivity('event', `Deleted event “${ev.title}”.`);
  saveDb();
  invalidateCache('events');
  await delay(null, 300);
};

/* ── Content ─────────────────────────────────────────── */

type ContentKind = 'articles' | 'resources' | 'albums' | 'officers' | 'affiliates';
interface ContentMap {
  articles: Article;
  resources: Resource;
  albums: Album;
  officers: Officer;
  affiliates: Affiliate;
}
const keyOf = <K extends ContentKind>(kind: K, item: ContentMap[K]): string =>
  kind === 'articles' ? (item as Article).slug : (item as Exclude<ContentMap[K], Article>).id;
const titleOf = (item: Article | Resource | Album | Officer | Affiliate) => ('title' in item ? item.title : item.name);
const LABEL: Record<ContentKind, string> = { articles: 'article', resources: 'resource', albums: 'album', officers: 'officer', affiliates: 'affiliate' };

/** Create or update one content item. `originalKey` is the item's key before editing ('' for new). */
export const saveContent = async <K extends ContentKind>(kind: K, item: ContentMap[K], originalKey: string): Promise<ContentMap[K]> => {
  const list = db[kind] as ContentMap[K][];
  const next = structuredClone(item);
  if (kind === 'articles') {
    const a = next as Article;
    a.slug = a.slug || slugify(a.title);
    if (list.some((x) => keyOf(kind, x) === a.slug && a.slug !== originalKey)) a.slug = `${a.slug}-${code(3).toLowerCase()}`;
  } else {
    const n = next as Exclude<ContentMap[K], Article>;
    n.id = n.id || `${kind.slice(0, 3)}-${code(6).toLowerCase()}`;
  }
  const i = originalKey ? list.findIndex((x) => keyOf(kind, x) === originalKey) : -1;
  if (i >= 0) list[i] = next;
  else list.unshift(next);
  logActivity('content', `${i >= 0 ? 'Updated' : 'Added'} ${LABEL[kind]} “${titleOf(next)}”.`);
  saveDb();
  invalidateCache(kind);
  return delay(next, 400);
};

export const deleteContent = async (kind: ContentKind, key: string): Promise<void> => {
  const list = db[kind] as ContentMap[ContentKind][];
  const item = list.find((x) => keyOf(kind, x) === key);
  (db[kind] as ContentMap[ContentKind][]) = list.filter((x) => keyOf(kind, x) !== key);
  if (item) logActivity('content', `Deleted ${LABEL[kind]} “${titleOf(item)}”.`);
  saveDb();
  invalidateCache(kind);
  await delay(null, 300);
};

export const fetchContent = async <K extends ContentKind>(kind: K): Promise<ContentMap[K][]> => delay(db[kind] as ContentMap[K][], 250);

export type { ContentKind, ContentMap };
