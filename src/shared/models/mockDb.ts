/**
 * MODEL — mock database shared by the public API service and the admin
 * service. Persisted to localStorage so demo actions (applications,
 * payments, check-ins, content edits) survive a page reload, and so a change
 * made in the admin panel shows on the public site. No React here.
 *
 * Replace with real API calls once the Node.js backend exists.
 */
import * as data from './mockData';
import type {
  ActivityItem,
  ActivityKind,
  Affiliate,
  Album,
  Article,
  ChamberEvent,
  EventRegistration,
  Member,
  MemberAccount,
  MembershipApplication,
  Officer,
  Resource,
} from './types';

export interface MockDb {
  accounts: MemberAccount[];
  members: Member[];
  applications: MembershipApplication[];
  registrations: EventRegistration[];
  events: ChamberEvent[];
  articles: Article[];
  resources: Resource[];
  albums: Album[];
  officers: Officer[];
  affiliates: Affiliate[];
  activity: ActivityItem[];
}

// v3 adds the admin collections; older demo data is re-seeded.
const DB_KEY = 'pcci.mockdb.v3';

const seed = (): MockDb =>
  structuredClone({
    accounts: data.accounts,
    members: data.members,
    applications: data.applications,
    registrations: data.registrations,
    events: data.events,
    articles: data.articles,
    resources: data.resources,
    albums: data.albums,
    officers: data.officers,
    affiliates: data.affiliates,
    activity: data.activity,
  });

const load = (): MockDb => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return { ...seed(), ...(JSON.parse(raw) as Partial<MockDb>) };
  } catch {
    /* storage unavailable */
  }
  return seed();
};

export const db: MockDb = load();

export const saveDb = () => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* storage unavailable or full (large uploads) */
  }
};

/** Restore every collection to the original sample data. */
export const resetDb = () => {
  Object.assign(db, seed());
  saveDb();
  invalidateAll();
};

/* ── Read cache ──────────────────────────────────────────
 * Several sections of one page may call the same ViewModel; caching the
 * request promise means the data is fetched once and shared.
 */
const cache = new Map<string, Promise<unknown>>();
export const cached =
  <T>(key: string, fn: () => Promise<T>) =>
  (): Promise<T> => {
    if (!cache.has(key)) cache.set(key, fn().catch((e) => { cache.delete(key); throw e; }));
    return cache.get(key) as Promise<T>;
  };
/** Drop cached reads after data changes. */
export const invalidateCache = (...keys: string[]) => keys.forEach((k) => cache.delete(k));
export const invalidateAll = () => cache.clear();

/* ── Helpers ─────────────────────────────────────────── */

export const delay = <T>(value: T, ms = 350): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

export const code = (len = 4) => Math.random().toString(36).toUpperCase().slice(2, 2 + len).padEnd(len, 'X');
export const makeReference = (prefix: string) => `${prefix}-${new Date().getFullYear()}-${code(5)}`;
export const today = () => new Date().toISOString().slice(0, 10);

/** Add a line to the admin activity feed (newest first, capped). */
export const logActivity = (kind: ActivityKind, text: string) => {
  db.activity.unshift({ id: `act-${code(6)}`, at: new Date().toISOString(), kind, text });
  db.activity = db.activity.slice(0, 60);
};

/**
 * Apply a PAID dues payment to an account: activate or extend the
 * membership by a year. Shared by online payments and admin verification.
 */
export const applyDuesToAccount = (acc: MemberAccount) => {
  const base = acc.expiresOn && acc.status === 'ACTIVE' ? new Date(acc.expiresOn) : new Date();
  base.setFullYear(base.getFullYear() + 1);
  acc.expiresOn = base.toISOString().slice(0, 10);
  if (acc.status !== 'ACTIVE') {
    acc.status = 'ACTIVE';
    acc.memberSince = acc.memberSince ?? new Date().getFullYear();
    acc.memberId = acc.memberId ?? `PCCI-NM-${new Date().getFullYear()}-${code(4)}`;
  }
  acc.paymentToken = null;
  const app = db.applications.find((a) => a.accountId === acc.id || a.reference === acc.applicationRef);
  if (app) {
    app.status = 'ACTIVE';
    app.paymentToken = null;
  }
};
