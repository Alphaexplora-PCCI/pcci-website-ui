/**
 * MODEL — API service.
 *
 * Every function here is async and framework-agnostic. Today they resolve
 * mock data; when the Node.js backend is ready, replace the body of each
 * function with a `request()` call — ViewModels and Views don't change.
 *
 * Payments: `createCheckout` / `confirmCheckout` are stubs shaped like a
 * hosted-checkout gateway (e.g. PayMongo / Xendit). The real versions must
 * run server-side; the browser should only ever receive a checkout URL.
 */
import * as data from './mockData';
import type {
  Affiliate,
  ChamberEvent,
  CheckoutSession,
  EventRegistration,
  Member,
  MembershipApplication,
  MembershipPlan,
  Milestone,
  NavItem,
  Officer,
  PaymentMethod,
  PaymentMethodId,
  Pillar,
  RegistrantDetails,
  SealPart,
  SiteConfig,
  Supporter,
} from './types';

export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';

const delay = <T>(value: T, ms = 450): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

/** Thin fetch wrapper for when the backend exists. */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}

const makeReference = (prefix: string): string => {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `${prefix}-${stamp}${rand}`;
};

/* ── Content ─────────────────────────────────────────── */

/** Static site config — synchronous so the shell never flashes. */
export const getNavItems = (): NavItem[] => data.navItems;
export const getSiteConfig = (): SiteConfig => data.siteConfig;
export const fetchPillars = (): Promise<Pillar[]> => delay(data.pillars, 200);
export const fetchSealParts = (): Promise<SealPart[]> => delay(data.sealParts, 200);
export const fetchMilestones = (): Promise<Milestone[]> => delay(data.milestones, 200);
export const fetchOfficers = (): Promise<Officer[]> => delay(data.officers, 300);
export const fetchSupporters = (): Promise<Supporter[]> => delay(data.supporters, 200);

/* ── Directories ─────────────────────────────────────── */

export const fetchMembers = (): Promise<Member[]> => delay(data.members, 600);
export const fetchAffiliates = (): Promise<Affiliate[]> => delay(data.affiliates, 600);

/* ── Events ──────────────────────────────────────────── */

export const fetchEvents = (): Promise<ChamberEvent[]> => delay(data.events, 400);

export const fetchEventById = async (id: string): Promise<ChamberEvent | null> => {
  const all = await fetchEvents();
  return all.find((e) => e.id === id) ?? null;
};

/* ── Membership ──────────────────────────────────────── */

export const fetchMembershipPlan = (): Promise<MembershipPlan> => delay(data.membershipPlan, 150);
export const fetchPaymentMethods = (): Promise<PaymentMethod[]> => delay(data.paymentMethods, 0);

export const submitMembershipApplication = async (
  applicant: RegistrantDetails,
  plan: MembershipPlan,
  payment: CheckoutSession | null,
): Promise<MembershipApplication> =>
  delay(
    {
      reference: makeReference('NM'),
      applicant,
      plan,
      payment,
      submittedAt: new Date().toISOString(),
    },
    700,
  );

export const submitEventRegistration = async (
  eventId: string,
  registrant: RegistrantDetails,
  payment: CheckoutSession | null,
): Promise<EventRegistration> =>
  delay(
    {
      reference: makeReference('EV'),
      eventId,
      registrant,
      payment,
      submittedAt: new Date().toISOString(),
    },
    700,
  );

/* ── Payments (stubbed) ──────────────────────────────── */

export const createCheckout = async (amount: number, method: PaymentMethodId): Promise<CheckoutSession> =>
  delay({ reference: makeReference('PAY'), amount, method, status: 'pending' as const }, 500);

export const confirmCheckout = async (session: CheckoutSession): Promise<CheckoutSession> =>
  delay({ ...session, status: 'paid' as const }, 1100);
