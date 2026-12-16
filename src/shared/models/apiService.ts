/**
 * MODEL, API service for the public website and the Member Portal.
 *
 * Every function is framework-agnostic and returns the shapes in types.ts.
 * Data comes from the PCCI API (pcci-backend-v1); fixed website text comes
 * from ./content. Payments are confirmed server-side, the browser never
 * decides a price.
 */
import * as site from './content/site';
import * as about from './content/about';
import * as legal from './content/legal';
import { ApiError, cached, fetchPage, formData, invalidateCache, request, type ListPage } from './http';
import type {
  Affiliate,
  Album,
  Article,
  Attendee,
  ChamberEvent,
  Committee,
  EventRegistration,
  Inquiry,
  MemberEventView,
  Member,
  MemberAccount,
  MembershipApplication,
  MembershipTier,
  Milestone,
  NavGroup,
  Officer,
  OrgStatement,
  PaymentMethod,
  OnlinePaymentMethodId,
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
  TierId,
} from './types';

export { invalidateCache };

/* ── Fixed website text (./content) ─────────────────── */

export const getNavGroups = (): NavGroup[] => site.navGroups;
export const getSiteConfig = (): SiteConfig => site.siteConfig;
export const fetchStats = async (): Promise<Stat[]> => site.stats;
export const fetchPillars = async (): Promise<Pillar[]> => about.pillars;
export const fetchOrgStatement = async (): Promise<OrgStatement> => about.orgStatement;
export const fetchSealParts = async (): Promise<SealPart[]> => about.sealParts;
export const fetchMilestones = async (): Promise<Milestone[]> => about.milestones;
export const fetchCommittees = async (): Promise<Committee[]> => about.committees;
export const fetchSupporters = async (): Promise<Supporter[]> => about.supporters;
export const getRequiredDocuments = (): RequiredDocument[] => site.requiredDocuments;
export const fetchPaymentMethods = async (): Promise<PaymentMethod[]> => site.paymentMethods;
/** Where to message for an OR / BIR Sales/Service Invoice: the chamber's number (when set) and email. */
export const getOrContact = (): string => {
  const { phone, email } = site.siteConfig;
  return [phone, email].filter(Boolean).join(', ');
};
export const getPrivacyPolicy = (): legal.LegalDocument => legal.privacyPolicy;
export const getTermsOfUse = (): legal.LegalDocument => legal.termsOfUse;

/* ── Lists ───────────────────────────────────────────────
 * Every list is fetched one batch at a time (`…Page`), at most 10 items per
 * request, and only when a screen shows it. The next batch loads when the
 * visitor scrolls near the end.
 */

/** Items per request. Every list loads at most 10 at a time. */
export const PAGE_SIZE = 10;
export const BATCH = { events: PAGE_SIZE, articles: PAGE_SIZE, members: PAGE_SIZE, albums: PAGE_SIZE, resources: PAGE_SIZE, payments: PAGE_SIZE } as const;

type Signal = AbortSignal | undefined;

/** null when there is no such item. */
const orNull = async <T>(p: Promise<T>): Promise<T | null> => {
  try {
    return await p;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
};

/* ── Directory, leadership ───────────────────────────── */

export type OfficerGroup = 'Officers' | 'Board of Directors';

/** One group of the board roster, 10 at a time. */
export const fetchOfficersPage = (group: OfficerGroup, cursor: string | null, signal?: Signal): Promise<ListPage<Officer>> =>
  fetchPage<Officer>('/officers', cursor, { query: { category: group }, limit: PAGE_SIZE, signal });

/** Affiliates, 10 at a time; `type` narrows to one kind of partner. */
export const fetchAffiliatesPage = (type: string | null, cursor: string | null, signal?: Signal): Promise<ListPage<Affiliate>> =>
  fetchPage<Affiliate>('/affiliates', cursor, { query: { category: type ?? undefined }, limit: PAGE_SIZE, signal });

/** The first 10 affiliates (the home page strip). */
export const fetchAffiliates = cached('affiliates', async () => (await fetchAffiliatesPage(null, null)).items);

/** Categories in use for resources, or types for affiliates (they can be added by the Secretariat). */
export const fetchContentCategories = (kind: 'resources' | 'affiliates' | 'articles' | 'albums') =>
  request<string[]>(`/content-categories/${kind}`, { auth: 'none' });

export interface DirectoryFilters {
  q?: string;
  industry?: string;
  /** Any of these industries (a sector). Ignored when `industry` is set. */
  industries?: string[];
  barangay?: string;
  businessType?: 'B2B' | 'B2C';
}

export const fetchMembersPage = (filters: DirectoryFilters, cursor: string | null, signal?: Signal): Promise<ListPage<Member>> =>
  fetchPage<Member>('/members', cursor, { query: { ...filters, industries: filters.industries?.length ? filters.industries.join(',') : undefined }, limit: BATCH.members, signal });

/** Filter choices for the directory, with counts, loaded once. */
export const fetchMemberFacets = cached('member-facets', () =>
  request<{ total: number; hasSamples: boolean; industries: { value: string; count: number }[]; barangays: { value: string; count: number }[] }>('/members/facets'),
);

export const fetchFeaturedMembers = async (limit: number, signal?: Signal) =>
  (await fetchPage<Member>('/members', null, { query: { featured: true }, limit, signal })).items;

/** Other listings in the same industry. */
export const fetchRelatedMembers = async (industry: string, excludeSlug: string, signal?: Signal) =>
  (await fetchPage<Member>('/members', null, { query: { industry, excludeSlug }, limit: 3, signal })).items;

export const fetchMemberBySlug = (slug: string, signal?: Signal) => orNull(request<Member>(`/members/${encodeURIComponent(slug)}`, { signal }));

/* ── Events ──────────────────────────────────────────── */

export type EventStatusFilter = 'upcoming' | 'past';

/** Upcoming: soonest first. Past: most recent first. */
export const fetchEventsPage = (status: EventStatusFilter, cursor: string | null, signal?: Signal): Promise<ListPage<ChamberEvent>> =>
  fetchPage<ChamberEvent>('/events', cursor, { query: { status }, limit: BATCH.events, signal });

/** Only the next few events (home page). */
export const fetchUpcomingEvents = async (limit: number, signal?: Signal) =>
  (await fetchPage<ChamberEvent>('/events', null, { query: { status: 'upcoming' }, limit, signal })).items;

/** How many upcoming and past events there are (the tab labels), without loading them. */
export const fetchEventCounts = async (signal?: Signal) => {
  const [up, past] = await Promise.all([
    fetchPage<ChamberEvent>('/events', null, { query: { status: 'upcoming' }, limit: 1, signal }),
    fetchPage<ChamberEvent>('/events', null, { query: { status: 'past' }, limit: 1, signal }),
  ]);
  return { upcoming: up.total ?? up.items.length, past: past.total ?? past.items.length };
};

/**
 * One event page. Public events are open to everyone. A members-only event
 * comes back only for a signed-in, active member (with their RSVP); anyone
 * else gets `membersOnly`, so the page can ask them to log in.
 */
export type EventLookup =
  | { kind: 'event'; event: ChamberEvent | MemberEventView }
  | { kind: 'membersOnly'; message: string; renew: boolean }
  | { kind: 'notFound' };

export const fetchEventBySlug = async (slug: string, signal?: Signal): Promise<EventLookup> => {
  try {
    return { kind: 'event', event: await request<ChamberEvent | MemberEventView>(`/events/${encodeURIComponent(slug)}`, { signal }) };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return { kind: 'notFound' };
    if (e instanceof ApiError && e.status === 403 && e.details.membersOnly) return { kind: 'membersOnly', message: e.message, renew: Boolean(e.details.renew) };
    throw e;
  }
};

/** True for a members-only event as a member sees it (it carries their RSVP). */
export const isMemberEvent = (e: ChamberEvent | MemberEventView): e is MemberEventView => e.visibility === 'members' && 'rsvpOpen' in e;

/* ── Members-only events (Member Portal) ─────────────── */

/** Upcoming members-only events, each with the member's answer. */
export const fetchMemberEvents = (signal?: Signal) => request<MemberEventView[]>('/portal/events', { signal });

/** Attending (issues a free ticket and reveals the venue) or not attending (gives the seat back). */
export const respondToEvent = async (eventId: string, response: 'attending' | 'declined') =>
  request<MemberEventView>(`/portal/events/${eventId}/rsvp`, { method: 'PUT', body: { response } });

/* ── Content ─────────────────────────────────────────── */

export const fetchArticlesPage = (category: string | null, cursor: string | null, signal?: Signal, q?: string): Promise<ListPage<Article>> =>
  fetchPage<Article>('/articles', cursor, { query: { category: category ?? undefined, q: q || undefined }, limit: BATCH.articles, signal });

export const fetchLatestArticles = async (limit: number, signal?: Signal) => (await fetchPage<Article>('/articles', null, { limit, signal })).items;

/** Other articles in the same category. */
export const fetchRelatedArticles = async (category: string, excludeId: string, signal?: Signal, limit = 3) =>
  (await fetchPage<Article>('/articles', null, { query: { category, exclude: excludeId }, limit, signal })).items;

/** The newest articles except one (the one being read). */
export const fetchOtherArticles = async (excludeId: string, limit: number, signal?: Signal) =>
  (await fetchPage<Article>('/articles', null, { query: { exclude: excludeId }, limit, signal })).items;

export const fetchArticleBySlug = (slug: string, signal?: Signal) => orNull(request<Article>(`/articles/${encodeURIComponent(slug)}`, { signal }));

export const fetchResourcesPage = (filters: { category?: string; q?: string }, cursor: string | null, signal?: Signal): Promise<ListPage<Resource>> =>
  fetchPage<Resource>('/resources', cursor, { query: { ...filters }, limit: BATCH.resources, signal });

export const fetchAlbumsPage = (category: string | null, cursor: string | null, signal?: Signal, q?: string): Promise<ListPage<Album>> =>
  fetchPage<Album>('/albums', cursor, { query: { category: category ?? undefined, q: q || undefined }, limit: BATCH.albums, signal });

/** One album, for its page (null when it no longer exists). */
export const fetchAlbum = (id: string, signal?: Signal) => orNull(request<Album>(`/albums/${encodeURIComponent(id)}`, { signal }));

/** The first album whose title matches (e.g. a specific event's photos). */
export const findAlbum = async (title: string, signal?: Signal) => (await fetchPage<Album>('/albums', null, { query: { q: title }, limit: 1, signal })).items[0] ?? null;

export const fetchRecentAlbums = async (limit: number, signal?: Signal) => (await fetchPage<Album>('/albums', null, { limit, signal })).items;

/** The first three photos from the newest albums (home page; shared by two sections, fetched once). */
export const fetchHomePhotos = cached('home-photos', async () =>
  (await fetchRecentAlbums(3))
    .flatMap((a) => a.photos.filter((p) => p.src).map((p) => ({ src: p.src as string, caption: p.caption, album: a.title, date: a.date })))
    .slice(0, 3),
);

/** A download link, or the reason it can't be downloaded. Uses the member's login for member-only files. */
export const requestResourceDownload = async (resourceId: string): Promise<{ ok: boolean; message: string; url?: string }> => {
  try {
    const { url } = await request<{ url: string }>(`/resources/${resourceId}/download`);
    return { ok: true, message: 'Download started.', url };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not download this file.' };
  }
};

export const submitInquiry = (inquiry: Inquiry) => request<{ reference: string }>('/inquiries', { method: 'POST', body: inquiry, auth: 'none' });

/* ── Membership application ──────────────────────────── */

export const fetchMembershipTiers = cached('tiers', () => request<MembershipTier[]>('/membership/tiers', { auth: 'none' }));

export const submitMembershipApplication = (
  applicant: RegistrantDetails,
  businessName: string,
  tierId: TierId,
  documents: { id: RequiredDocumentId; file: File }[],
): Promise<MembershipApplication> =>
  request<MembershipApplication>('/applications', {
    method: 'POST',
    auth: 'none',
    body: formData({ ...applicant, businessName, tierId }, Object.fromEntries(documents.map((d) => [d.id, d.file]))),
  });

/* ── Checkout ────────────────────────────────────────── */

/** What the checkout form collects. The API works out the amount. */
export interface CheckoutInput {
  method: OnlinePaymentMethodId;
}

/* ── Event registration ──────────────────────────────── */

export const registerForEvent = async (params: {
  eventId: string;
  registrant: RegistrantDetails;
  attendees: Attendee[];
  rate: 'Member' | 'Guest';
  /** null for free events. */
  payment: CheckoutInput | null;
}): Promise<EventRegistration> => {
  const { eventId, registrant, attendees, rate, payment } = params;
  const reg = await request<EventRegistration>(`/events/${eventId}/registrations`, {
    method: 'POST',
    body: { registrant, attendees, rate, method: payment?.method },
  });
  return reg;
};

/* ── Member auth & portal ────────────────────────────── */

export const memberLogin = (email: string, password: string) =>
  request<{ token: string; account: MemberAccount }>('/auth/member/login', { method: 'POST', body: { email, password }, auth: 'none' });

/** The signed-in member's account (needs a member token). */
export const fetchMyAccount = () => request<MemberAccount>('/portal/account');

/** Change the name on the member's own account. */
export const updateMyName = (firstName: string, lastName: string) =>
  request<MemberAccount>('/portal/account', { method: 'PATCH', body: { firstName, lastName } });

/** Ask to change the login email. The Secretariat confirms it before it takes effect. */
export const requestEmailChange = (email: string) => request<MemberAccount>('/portal/email-change', { method: 'POST', body: { email } });

/** Withdraw a pending email change. */
export const cancelEmailChange = () => request<MemberAccount>('/portal/email-change', { method: 'DELETE' });

export const updateMemberProfile = async (patch: Partial<Member>): Promise<Member> => {
  const m = await request<Member>('/portal/profile', { method: 'PATCH', body: patch });
  invalidateCache('member-facets');
  return m;
};

/** Upload a logo for the member's own listing; returns its public URL. */
export const uploadMemberLogo = async (file: File): Promise<string> =>
  (await request<{ url: string }>('/portal/logo', { method: 'POST', body: formData({}, { image: file }) })).url;

/** The member's payments, one batch at a time; `totalPaid` is across all of them. */
export const fetchMyPaymentsPage = async (cursor: string | null, signal?: Signal) => {
  const page = await fetchPage<PaymentRecord>('/portal/payments', cursor, { limit: BATCH.payments, signal });
  return { ...page, totalPaid: typeof page.meta.totalPaid === 'number' ? page.meta.totalPaid : null };
};

/** Renewal (or first dues) from the Member Portal. */
export const payDues = async (input: CheckoutInput): Promise<{ payment: PaymentRecord; account: MemberAccount }> =>
  request('/portal/dues', {
    method: 'POST',
    body: { method: input.method },
  });

/** The emailed approval link. null when the link is invalid or used. */
export const fetchPaymentLink = (token: string) =>
  orNull(request<{ account: MemberAccount; tier: MembershipTier }>(`/payment-links/${encodeURIComponent(token)}`, { auth: 'none' }));

/** First dues from the emailed link; also sets the portal password and signs the member in. */
export const payPaymentLink = (token: string, input: CheckoutInput & { password: string }) =>
  request<{ payment: PaymentRecord; account: MemberAccount; token: string }>(`/payment-links/${encodeURIComponent(token)}/pay`, {
    method: 'POST',
    auth: 'none',
    body: { method: input.method, password: input.password },
  });
