/**
 * MODEL, admin (Secretariat) service. Same rules as apiService: async,
 * no React. Every call goes to the PCCI API with the admin's token, so a
 * change made here shows on the public website and in the Member Portal.
 */
import { fetchAll, fetchPage, formData, invalidateCache, request, setToken, type ListPage } from './http';
import type {
  HappeningNowEvent,
  AdminAttendee,
  AdminDashboard,
  AdminEventDetail,
  AdminEventSummary,
  AdminMemberRow,
  AdminRsvpEntry,
  AdminPayment,
  AdminUser,
  Affiliate,
  Album,
  Article,
  ChamberEvent,
  CheckInResult,
  ContentSearchHit,
  EmailChangeRequest,
  EmailChangeStatus,
  EventPhase,
  EventVisibility,
  Member,
  MembershipApplication,
  Officer,
  Resource,
} from './types';

const admin = { auth: 'admin' as const };

/** Small public lists the website caches in this tab; dropped after admin edits so the site shows them. */
const PUBLIC_CACHE: Record<string, string[]> = {
  events: [],
  articles: [],
  resources: [],
  albums: [],
  officers: ['officers'],
  affiliates: ['affiliates'],
  members: ['member-facets'],
};

/** Rows per batch in admin tables (at most 10 per request); the next batch loads as the table is scrolled. */
export const ADMIN_BATCH = 10;
type Signal = AbortSignal | undefined;

/* ── Auth ────────────────────────────────────────────── */

export const adminLogin = async (email: string, password: string): Promise<AdminUser> => {
  const { token, user } = await request<{ token: string; user: AdminUser }>('/auth/admin/login', { method: 'POST', body: { email, password }, auth: 'none' });
  setToken('admin', token);
  return user;
};

export const adminLogout = () => setToken('admin', null);

/** Who the stored admin token belongs to (throws when it has expired). */
export const fetchCurrentAdmin = async (): Promise<AdminUser> => (await request<{ role: string; user: AdminUser }>('/auth/me', admin)).user;

/* ── Dashboard ───────────────────────────────────────── */

/** Everything the dashboard shows, computed by the API (counts and a few names, not whole lists). */
export const fetchAdminDashboard = (signal?: Signal) => request<AdminDashboard>('/admin/dashboard', { ...admin, signal });

/** Counts for the sidebar badges. */
export const fetchAdminCounts = () => request<{ applications: number; payments: number; emailChanges?: number }>('/admin/counts', admin);

/* ── Applications ────────────────────────────────────── */

export type ApplicationStatusFilter = 'PENDING_REVIEW' | 'APPROVED_FOR_PAYMENT' | 'ACTIVE' | 'REJECTED' | 'all';

export const fetchApplicationsPage = (status: ApplicationStatusFilter, q: string, cursor: string | null, signal?: Signal): Promise<ListPage<MembershipApplication>> =>
  fetchPage<MembershipApplication>('/admin/applications', cursor, { ...admin, query: { status: status === 'all' ? undefined : status, q: q || undefined }, limit: ADMIN_BATCH, signal });

/** How many applications are in each status (the tabs), with the search applied. */
export const fetchApplicationCounts = (q: string, signal?: Signal) =>
  request<Record<string, number>>('/admin/applications/counts', { ...admin, query: { q: q || undefined }, signal });

export const fetchApplication = (id: string, signal?: Signal) => request<MembershipApplication>(`/admin/applications/${id}`, { ...admin, signal });

/** A short-lived link to one uploaded document. */
export const getDocumentUrl = async (applicationId: string, documentId: string) =>
  (await request<{ url: string }>(`/admin/applications/${applicationId}/documents/${documentId}`, admin)).url;

/** Returns the payment link as a site path, e.g. /pay/abc123. */
export const approveApplication = async (id: string, note: string): Promise<{ application: MembershipApplication; paymentLink: string }> => {
  const res = await request<{ application: MembershipApplication; paymentLink: string }>(`/admin/applications/${id}/approve`, { ...admin, method: 'POST', body: { note } });
  const path = (() => {
    try {
      return new URL(res.paymentLink).pathname;
    } catch {
      return res.paymentLink;
    }
  })();
  return { application: res.application, paymentLink: path };
};

export const rejectApplication = (id: string, reason: string) =>
  request<MembershipApplication>(`/admin/applications/${id}/reject`, { ...admin, method: 'POST', body: { reason } });

/* ── Payments & Official Receipts ────────────────────── */

export type PaymentTabFilter = 'all' | 'or';
const paymentQuery = (tab: PaymentTabFilter, q: string) => ({
  hasOr: tab === 'or' ? 'true' : undefined,
  q: q || undefined,
});

export const fetchPaymentsPage = (tab: PaymentTabFilter, q: string, cursor: string | null, signal?: Signal): Promise<ListPage<AdminPayment>> =>
  fetchPage<AdminPayment>('/admin/payments', cursor, { ...admin, query: paymentQuery(tab, q), limit: ADMIN_BATCH, signal });

/** Count and amount for each tab, with the search applied. */
export const fetchPaymentSummary = (q: string, signal?: Signal) =>
  request<Record<PaymentTabFilter, { count: number; total: number }>>('/admin/payments/summary', { ...admin, query: { q: q || undefined }, signal });

/** Every payment in a tab, only for the CSV export, when the button is pressed. */
export const fetchAllPayments = (tab: PaymentTabFilter, q: string) => fetchAll<AdminPayment>('/admin/payments', { ...admin, query: paymentQuery(tab, q) });

export const issueOfficialReceipt = async (id: string, orNumber: string): Promise<void> => {
  await request(`/admin/payments/${id}/official-receipt`, { ...admin, method: 'POST', body: { orNumber: orNumber.trim() } });
};

/* ── Members ─────────────────────────────────────────── */

/** The member roster: one bounded list, loaded when the Members screen opens. */
export type MemberRosterFilter = 'all' | 'due' | 'expired' | 'unlisted' | 'featured' | 'terminated';
const rosterQuery = (filter: MemberRosterFilter, q: string) => ({ filter, q: q || undefined });

export interface AdminMembersPage {
  rows: AdminMemberRow[];
  /** The page that came back (1-based) and how many pages the tab has. */
  page: number;
  pageCount: number;
  /** How many rows each tab holds, with the search applied. */
  counts: Record<MemberRosterFilter, number>;
}

export type MemberSort = 'name' | 'name_desc' | 'newest' | 'renewal';

/** One numbered page of the roster (10 rows) for a tab, search and order. */
export const fetchAdminMembersPage = async (filter: MemberRosterFilter, q: string, page: number, signal?: Signal, sort: MemberSort = 'name'): Promise<AdminMembersPage> => {
  const res = await fetchPage<AdminMemberRow>('/admin/members', null, { ...admin, query: { ...rosterQuery(filter, q), page, sort }, limit: ADMIN_BATCH, signal });
  const meta = res.meta as { page?: number; pageCount?: number; counts?: Record<MemberRosterFilter, number> };
  return { rows: res.items, page: meta.page ?? page, pageCount: meta.pageCount ?? 1, counts: meta.counts ?? { all: 0, due: 0, expired: 0, unlisted: 0, featured: 0, terminated: 0 } };
};

/** Every row of a tab and search, for the CSV export only. */
export const fetchAllAdminMembers = (filter: MemberRosterFilter, q: string) => fetchAll<AdminMemberRow>('/admin/members', { ...admin, query: rosterQuery(filter, q) });

/** `listingId` is the directory listing's id (row.member.id). */
export const setMemberFeatured = async (listingId: string, featured: boolean): Promise<void> => {
  await request(`/admin/members/${listingId}/featured`, { ...admin, method: 'PATCH', body: { featured } });
  invalidateCache(...PUBLIC_CACHE.members!);
};

export const sendRenewalReminder = async (accountId: string): Promise<string> =>
  (await request<{ sentTo: string }>(`/admin/accounts/${accountId}/renewal-reminder`, { ...admin, method: 'POST' })).sentTo;

/** End a membership: listing hidden, member rates and members-only access stop, the member is emailed. */
export const terminateMembership = async (accountId: string, reason: string): Promise<void> => {
  await request(`/admin/accounts/${accountId}/terminate`, { ...admin, method: 'POST', body: { reason: reason.trim() || undefined } });
  invalidateCache(...PUBLIC_CACHE.members!);
};

/** Undo a termination; returns the new status (ACTIVE, or EXPIRED when the paid period is over). */
export const reinstateMembership = async (accountId: string): Promise<'ACTIVE' | 'EXPIRED'> => {
  const r = await request<{ status: 'ACTIVE' | 'EXPIRED' }>(`/admin/accounts/${accountId}/reinstate`, { ...admin, method: 'POST' });
  invalidateCache(...PUBLIC_CACHE.members!);
  return r.status;
};

/** Publish a directory listing for an active member. */
export const createDirectoryListing = async (accountId: string): Promise<Member> => {
  const m = await request<Member>(`/admin/accounts/${accountId}/listing`, { ...admin, method: 'POST' });
  invalidateCache(...PUBLIC_CACHE.members!);
  return m;
};

/* ── Events, RSVPs, attendees, check-in ──────────────── */

export type EventAudienceFilter = EventVisibility | 'all';
const audience = (v: EventAudienceFilter) => (v === 'all' ? undefined : v);

/** One batch of a tab (Upcoming, Drafts, Past, Cancelled, Archived), with ticket and RSVP figures. */
/** date: soonest first; date_desc: latest first; name: A–Z; newest: last created. Unset: by date, in the tab's usual direction. */
export type EventSort = 'date' | 'date_desc' | 'name' | 'newest';

/** A stage, or "all": every event that isn't archived. */
export type EventPhaseFilter = EventPhase | 'all';

export interface AdminEventStats {
  upcomingThisMonth: number;
  happeningThisWeek: number;
  completedThisMonth: number;
}

/** The three figures above Admin › Events (Manila dates). */
export const fetchAdminEventStats = (signal?: Signal) => request<AdminEventStats>('/admin/events/stats', { ...admin, signal });

/** Every event of a status, audience and search, for the CSV export only. */
export const fetchAllAdminEvents = (phase: EventPhaseFilter, visibility: EventAudienceFilter, q: string) =>
  fetchAll<AdminEventSummary>('/admin/events', { ...admin, query: { phase, visibility: audience(visibility), q: q || undefined } });

export interface AdminEventsNumberedPage {
  items: AdminEventSummary[];
  page: number;
  pageCount: number;
  total: number;
}

/** One numbered page of events (10 rows) for a tab, audience, search and order. */
export const fetchAdminEventsNumbered = async (
  phase: EventPhaseFilter,
  visibility: EventAudienceFilter,
  q: string,
  page: number,
  sort: EventSort | null,
  signal?: Signal,
  pageSize = ADMIN_BATCH,
): Promise<AdminEventsNumberedPage> => {
  const res = await fetchPage<AdminEventSummary>('/admin/events', null, {
    ...admin,
    query: { phase, visibility: audience(visibility), q: q || undefined, page, sort: sort ?? undefined },
    limit: pageSize,
    signal,
  });
  const meta = res.meta as { page?: number; pageCount?: number };
  return { items: res.items, page: meta.page ?? page, pageCount: meta.pageCount ?? 1, total: res.total ?? res.items.length };
};

/** Events whose door check-in is open now (from 2 hours before the start to the end of the event day). */
export const fetchHappeningNow = (signal?: Signal) => request<HappeningNowEvent[]>('/admin/events/happening-now', { ...admin, signal });

/** How many events each tab holds, with the search and audience applied. */
export const fetchAdminEventCounts = (visibility: EventAudienceFilter, q: string, signal?: Signal) =>
  request<Record<EventPhaseFilter, number>>('/admin/events/counts', { ...admin, query: { visibility: audience(visibility), q: q || undefined }, signal });

/** One event with its figures: sales, revenue, capacity, attendance, RSVPs. */
export const fetchAdminEventSummary = (id: string, signal?: Signal) => request<AdminEventDetail>(`/admin/events/${id}/summary`, { ...admin, signal });

/** One event, for the editor. */
export const fetchAdminEvent = (id: string, signal?: Signal) => request<ChamberEvent>(`/admin/events/${id}`, { ...admin, signal });

/** One batch of an event's attendees (search by name, email or ticket code). */
export const fetchAttendeesPage = (eventId: string, q: string, cursor: string | null, signal?: Signal): Promise<ListPage<AdminAttendee>> =>
  fetchPage<AdminAttendee>(`/admin/events/${eventId}/attendees`, cursor, { ...admin, query: { q: q || undefined }, limit: ADMIN_BATCH, signal });

/** Every attendee, for the CSV export only. */
export const fetchAllAttendees = (eventId: string) => fetchAll<AdminAttendee>(`/admin/events/${eventId}/attendees`, admin);

export type RsvpFilter = 'attending' | 'declined' | 'pending';

/** One batch of a members-only event's RSVPs: attending, not attending, or no reply yet. */
export const fetchRsvpsPage = (eventId: string, response: RsvpFilter, q: string, cursor: string | null, signal?: Signal): Promise<ListPage<AdminRsvpEntry>> =>
  fetchPage<AdminRsvpEntry>(`/admin/events/${eventId}/rsvps`, cursor, { ...admin, query: { response, q: q || undefined }, limit: ADMIN_BATCH, signal });

/** Every RSVP in one list, for the CSV export only. */
export const fetchAllRsvps = (eventId: string, response: RsvpFilter) => fetchAll<AdminRsvpEntry>(`/admin/events/${eventId}/rsvps`, { ...admin, query: { response } });

/** Email every active member who hasn't answered yet. */
export const sendRsvpReminders = async (eventId: string): Promise<number> =>
  (await request<{ sent: number }>(`/admin/events/${eventId}/rsvp-reminders`, { ...admin, method: 'POST' })).sent;

/** Answers with ok:false (not an error) for unknown, used, cancelled or unpaid tickets. */
/** How long a door scan waits for the API before asking to scan again. */
export const CHECK_IN_TIMEOUT_MS = 10_000;

export const checkInTicket = (eventId: string, rawCode: string) =>
  request<CheckInResult>(`/admin/events/${eventId}/check-ins`, {
    ...admin,
    method: 'POST',
    body: { code: rawCode },
    // A slow connection at the door shouldn't leave the scanner waiting; scanning again is safe.
    signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(CHECK_IN_TIMEOUT_MS) : undefined,
  });

export const undoCheckIn = async (ticketId: string): Promise<void> => {
  await request(`/admin/tickets/${ticketId}/check-in`, { ...admin, method: 'DELETE' });
};

/** Fix the name or email on a ticket. */
export const correctTicket = async (ticketId: string, attendeeName: string, attendeeEmail: string): Promise<void> => {
  await request(`/admin/tickets/${ticketId}`, { ...admin, method: 'PATCH', body: { attendeeName: attendeeName.trim(), attendeeEmail: attendeeEmail.trim() } });
};

/** Cancel one ticket; its seat goes back on sale. */
export const cancelTicket = async (ticketId: string): Promise<void> => {
  await request(`/admin/tickets/${ticketId}/cancel`, { ...admin, method: 'POST' });
  invalidateCache(...PUBLIC_CACHE.events!);
};

/** The fields the API accepts for an event. */
const eventBody = (e: ChamberEvent) => ({
  slug: e.slug || '',
  title: e.title,
  subtitle: e.subtitle ?? null,
  status: e.status,
  date: e.date,
  dateLabel: e.dateLabel,
  timeLabel: e.timeLabel ?? null,
  venue: e.venue,
  address: e.address ?? null,
  description: e.description,
  speakers: e.speakers,
  agenda: e.agenda,
  memberRate: e.memberRate,
  guestRate: e.guestRate,
  capacity: e.capacity,
  slotsRemaining: e.slotsRemaining,
  allowGroup: e.allowGroup,
  posterUrl: e.posterUrl ?? null,
  photoUrl: e.photoUrl ?? null,
  partners: e.partners ?? [],
  tags: e.tags,
  highlight: e.highlight ?? null,
  isPlaceholder: e.isPlaceholder,
  visibility: e.visibility,
  isDraft: e.isDraft,
  rsvpDeadline: e.visibility === 'members' ? e.rsvpDeadline : null,
  guidelines: e.guidelines,
  photos: e.photos,
});

/** Create (no id) or update an event. */
export const saveEvent = async (event: ChamberEvent): Promise<ChamberEvent> => {
  const saved = event.id
    ? await request<ChamberEvent>(`/admin/events/${event.id}`, { ...admin, method: 'PUT', body: eventBody(event) })
    : await request<ChamberEvent>('/admin/events', { ...admin, method: 'POST', body: eventBody(event) });
  invalidateCache(...PUBLIC_CACHE.events!);
  return saved;
};

export const deleteEvent = async (id: string): Promise<void> => {
  await request(`/admin/events/${id}`, { ...admin, method: 'DELETE' });
  invalidateCache(...PUBLIC_CACHE.events!);
};

/** Lifecycle actions; each returns the updated event. */
const eventAction = async (id: string, action: string, body?: unknown): Promise<ChamberEvent> => {
  const e = await request<ChamberEvent>(`/admin/events/${id}/${action}`, { ...admin, method: 'POST', body });
  invalidateCache(...PUBLIC_CACHE.events!);
  return e;
};
export const publishEvent = (id: string) => eventAction(id, 'publish');
export const setEventSalesPaused = (id: string, paused: boolean) => eventAction(id, 'sales', { paused });
export const completeEvent = (id: string) => eventAction(id, 'complete');
export const setEventArchived = (id: string, archived: boolean) => eventAction(id, 'archive', { archived });
export const cancelEvent = (id: string, reason: string) => eventAction(id, 'cancel', { reason: reason.trim() });
/** A new draft with the same details. */
export const duplicateEvent = (id: string) => eventAction(id, 'duplicate');

/* ── Content ─────────────────────────────────────────── */

type ContentKind = 'articles' | 'resources' | 'albums' | 'officers' | 'affiliates';
interface ContentMap {
  articles: Article;
  resources: Resource;
  albums: Album;
  officers: Officer;
  affiliates: Affiliate;
}

/** One batch of a content section, with an optional search. */
export const fetchContentPage = <K extends ContentKind>(kind: K, q: string, cursor: string | null, signal?: Signal): Promise<ListPage<ContentMap[K]>> =>
  fetchPage<ContentMap[K]>(`/admin/content/${kind}`, cursor, { ...admin, query: { q: q || undefined }, limit: ADMIN_BATCH, signal });

export type ContentSort = 'default' | 'newest' | 'oldest' | 'name' | 'name_desc';
export type ContentStatusFilter = 'all' | 'published' | 'sample';
export interface ContentListFilters {
  q: string;
  /** '' for every category. */
  category: string;
  status: ContentStatusFilter;
  sort: ContentSort;
}

/** An item as the admin list sends it: the item plus when it last changed. */
export type AdminContentItem<K extends ContentKind = ContentKind> = ContentMap[K] & { updatedAt?: string };

export interface ContentNumberedPage<K extends ContentKind = ContentKind> {
  items: AdminContentItem<K>[];
  page: number;
  pageCount: number;
  total: number;
}

const contentQuery = (f: Partial<ContentListFilters>) => ({
  q: f.q || undefined,
  category: f.category || undefined,
  status: f.status && f.status !== 'all' ? f.status : undefined,
});

/** One numbered page of a content section, filtered and ordered. */
export const fetchContentNumbered = async <K extends ContentKind>(kind: K, f: ContentListFilters, page: number, pageSize: number, signal?: Signal): Promise<ContentNumberedPage<K>> => {
  const res = await fetchPage<AdminContentItem<K>>(`/admin/content/${kind}`, null, {
    ...admin,
    query: { ...contentQuery(f), sort: f.sort === 'default' ? undefined : f.sort, page },
    limit: pageSize,
    signal,
  });
  const meta = res.meta as { page?: number; pageCount?: number };
  return { items: res.items, page: meta.page ?? page, pageCount: meta.pageCount ?? 1, total: res.total ?? res.items.length };
};

export interface ContentFacets {
  total: number;
  published: number;
  sample: number;
  categories: { value: string; count: number }[];
}

/** Counts for a section's Category and Status menus (each with the other filters and the search applied). */
export const fetchContentFacets = (kind: ContentKind, f: Partial<ContentListFilters>, signal?: Signal) =>
  request<ContentFacets>(`/admin/content/${kind}/facets`, { ...admin, query: contentQuery(f), signal });

export interface ContentOverviewEntry {
  total: number;
  /** Items still showing sample text. */
  samples: number;
  /** Changed in the last 30 days. */
  recent: number;
  lastUpdated: string | null;
}

/** Manage content at a glance, per section. */
export const fetchContentOverview = (signal?: Signal) => request<Record<ContentKind, ContentOverviewEntry>>('/admin/content/overview', { ...admin, signal });

/** One item, for the editor. */
export const fetchContentItem = <K extends ContentKind>(kind: K, id: string, signal?: Signal) =>
  request<ContentMap[K]>(`/admin/content/${kind}/${id}`, { ...admin, signal });

/** How many items each section has (the Manage content hub). */
export const fetchContentCounts = (signal?: Signal) => request<Record<string, number>>('/admin/content/counts', { ...admin, signal });

/** Create or update one item. `originalKey` is the item's id ('' for new). */
export const saveContent = async <K extends ContentKind>(kind: K, item: ContentMap[K], originalKey: string): Promise<ContentMap[K]> => {
  const saved = originalKey
    ? await request<ContentMap[K]>(`/admin/content/${kind}/${originalKey}`, { ...admin, method: 'PUT', body: item })
    : await request<ContentMap[K]>(`/admin/content/${kind}`, { ...admin, method: 'POST', body: item });
  invalidateCache(...(PUBLIC_CACHE[kind] ?? []));
  return saved;
};

export const deleteContent = async (kind: ContentKind, key: string): Promise<void> => {
  await request(`/admin/content/${kind}/${key}`, { ...admin, method: 'DELETE' });
  invalidateCache(...(PUBLIC_CACHE[kind] ?? []));
};

/** Upload (or replace) the file behind a resource. */
export const uploadResourceFile = async (resourceId: string, file: File): Promise<Resource> => {
  const r = await request<Resource>(`/admin/content/resources/${resourceId}/file`, { ...admin, method: 'POST', body: formData({}, { file }) });
  invalidateCache(...PUBLIC_CACHE.resources!);
  return r;
};

/**
 * How an uploaded image is used. The server resizes it to the width for that
 * use (hero 2560px, content 1600px, thumbnail 800px), converts to sRGB,
 * strips EXIF/GPS, saves JPEG at about 82% (PNG when it has transparency)
 * and names the file from `name` (lowercase-hyphenated, for SEO).
 */
export type ImageRole = 'hero' | 'content' | 'thumb';
export type ImageFolder = 'news' | 'gallery' | 'events' | 'officers' | 'affiliates' | 'logos' | 'misc';

export interface UploadedImage {
  url: string;
  fileName: string;
  /** Bytes after processing, and of the file as chosen. */
  size: number;
  originalSize: number;
  width: number;
  height: number;
  format: 'JPEG' | 'PNG';
}

/** Upload a website image (cover, photo) to storage (Cloudflare R2 when set up). */
export const uploadImage = (file: File, opts: { role: ImageRole; folder: ImageFolder; name?: string }): Promise<UploadedImage> =>
  request<UploadedImage>('/admin/uploads/images', {
    ...admin,
    method: 'POST',
    body: formData({ role: opts.role, folder: opts.folder, name: opts.name?.trim() || undefined }, { image: file }),
  });

/** Categories (resources) or types (affiliates) in use, for the pickers. */
export const fetchAdminCategories = (kind: 'articles' | 'albums' | 'resources' | 'affiliates') => request<string[]>(`/content-categories/${kind}`, admin);

/* ── Email changes (members asking to change their login email) ── */

export const fetchEmailChangesPage = (status: EmailChangeStatus, q: string, cursor: string | null, signal?: Signal) =>
  fetchPage<EmailChangeRequest>('/admin/email-changes', cursor, { ...admin, query: { status, q: q || undefined }, limit: ADMIN_BATCH, signal });

export const approveEmailChange = (id: string) => request<EmailChangeRequest>(`/admin/email-changes/${id}/approve`, { ...admin, method: 'POST' });

export const rejectEmailChange = (id: string, reason: string) =>
  request<EmailChangeRequest>(`/admin/email-changes/${id}/reject`, { ...admin, method: 'POST', body: { reason: reason.trim() } });

export type { ContentKind, ContentMap };

/* ── Search across all website content ───────────────── */

/** Any keyword, anywhere in the website's content (accent-insensitive; every word must match). */
export const searchContent = async (query: string, signal?: Signal): Promise<ContentSearchHit[]> => {
  if (!query.trim()) return [];
  return request<ContentSearchHit[]>('/admin/search', { ...admin, query: { q: query.trim(), limit: ADMIN_BATCH }, signal });
};
