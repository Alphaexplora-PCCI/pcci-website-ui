/**
 * MODEL, HTTP client for the PCCI API (pcci-backend-v1). No React here.
 *
 * - Unwraps the API envelope `{ data, message, meta }`.
 * - Throws ApiError with the API's own message, so ViewModels can show it.
 * - Attaches the right bearer token: the member's (Member Portal) or the
 *   admin's (admin panel). Tokens live in localStorage.
 * - Lists are paged: `fetchPage` gets one batch (the next one is asked for
 *   only when the screen needs it). `fetchAll` walks every page, and is kept
 *   for one-off jobs like a CSV export.
 * - Every call can be cancelled with an AbortSignal, so a screen that is
 *   left (or whose filters change) stops waiting for data it won't show.
 */

export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:4000/api/v1';

/* ── Tokens ─────────────────────────────────────────── */

export type TokenKind = 'member' | 'admin';
const TOKEN_KEY: Record<TokenKind, string> = { member: 'pcci.member.token', admin: 'pcci.admin.token' };

export const getToken = (kind: TokenKind): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY[kind]);
  } catch {
    return null;
  }
};

export const setToken = (kind: TokenKind, token: string | null) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY[kind], token);
    else localStorage.removeItem(TOKEN_KEY[kind]);
  } catch {
    /* storage unavailable */
  }
};

/** Called when the API says a token is no longer valid (expired, revoked). */
const expiredListeners = new Set<(kind: TokenKind) => void>();
export const onTokenExpired = (fn: (kind: TokenKind) => void) => {
  expiredListeners.add(fn);
  return () => {
    expiredListeners.delete(fn);
  };
};

/* ── Errors ─────────────────────────────────────────── */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, unknown>;

  constructor(message: string, status: number, code: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const errorMessage = (e: unknown, fallback = 'Something went wrong. Please try again.') =>
  e instanceof Error && e.message ? e.message : fallback;

/* ── Requests ───────────────────────────────────────── */

export interface Page<T> {
  data: T;
  meta: { limit?: number; nextCursor?: string | null; hasMore?: boolean; total?: number; [k: string]: unknown };
  message: string;
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON-serialisable body, or FormData for uploads. */
  body?: unknown;
  /** Which token to send. Public routes send the member's token when there is one. */
  auth?: TokenKind | 'none';
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Cancels the request (screen closed, filters changed). */
  signal?: AbortSignal;
}

/** True for a request that was cancelled on purpose, not an error to show. */
export const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

const buildUrl = (path: string, query?: Options['query']) => {
  const url = new URL(`${API_BASE_URL}${path}`);
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  });
  return url.toString();
};

/** Full response (data + meta). */
export async function requestPage<T>(path: string, { method = 'GET', body, auth = 'member', query, signal }: Options = {}): Promise<Page<T>> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = auth === 'none' ? null : getToken(auth);
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), { method, headers, body: payload, signal });
  } catch (e) {
    if (isAbort(e)) throw e;
    throw new ApiError('Can’t reach the server. Check your connection, or that the API is running.', 0, 'NETWORK_ERROR');
  }

  const json = (await res.json().catch(() => null)) as
    | (Page<T> & { error?: undefined })
    | { error: { code: string; message: string; details?: Record<string, unknown> } }
    | null;

  if (!res.ok || !json || 'error' in json && json.error) {
    const err = json && 'error' in json && json.error ? json.error : { code: 'HTTP_ERROR', message: `Request failed (${res.status}).` };
    if (res.status === 401 && token && auth !== 'none') expiredListeners.forEach((l) => l(auth));
    throw new ApiError(err.message, res.status, err.code, err.details ?? {});
  }
  return json as Page<T>;
}

/** Just the `data`. */
export const request = async <T>(path: string, options?: Options): Promise<T> => (await requestPage<T>(path, options)).data;

/** One batch of a list, plus where the next batch starts. */
export interface ListPage<T> {
  items: T[];
  nextCursor: string | null;
  /** How many match in all, when the API counts them. */
  total: number | null;
  meta: Page<T[]>['meta'];
}

export async function fetchPage<T>(path: string, cursor: string | null, options: Options & { limit?: number } = {}): Promise<ListPage<T>> {
  // Every list loads at most 10 items per request.
  const { limit = 10, ...rest } = options;
  const page = await requestPage<T[]>(path, { ...rest, query: { ...rest.query, limit, cursor: cursor ?? undefined } });
  return {
    items: page.data,
    nextCursor: page.meta.hasMore ? (page.meta.nextCursor ?? null) : null,
    total: typeof page.meta.total === 'number' ? page.meta.total : null,
    meta: page.meta,
  };
}

/**
 * Every item of a cursor-paginated list (one-off jobs such as a CSV export).
 * Still 10 per request, like every other list; it just keeps asking.
 */
export async function fetchAll<T>(path: string, options: Options = {}): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < 1000; i++) {
    const page = await requestPage<T[]>(path, { ...options, query: { ...options.query, limit: 10, cursor } });
    items.push(...page.data);
    if (!page.meta.hasMore || !page.meta.nextCursor) break;
    cursor = page.meta.nextCursor;
  }
  return items;
}

/** Build multipart form data; objects/arrays are sent as JSON strings. */
export const formData = (fields: Record<string, unknown>, files: Record<string, File | null | undefined> = {}) => {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    fd.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  });
  Object.entries(files).forEach(([k, f]) => f && fd.set(k, f, f.name));
  return fd;
};

/* ── Read cache ──────────────────────────────────────────
 * Several sections of one page may ask for the same list; caching the
 * request promise means it is fetched once and shared.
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

