/**
 * VIEWMODEL support for the admin panel: the signed-in admin, a
 * revision counter that makes every admin screen reload after a change,
 * and a toast message. Built on useSyncExternalStore, so no provider is
 * needed and the public site never loads this code.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { adminLogin, adminLogout } from '../../../shared/models/adminService';
import { getToken, isAbort, onTokenExpired, type ListPage } from '../../../shared/models/http';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import type { AdminUser } from '../../../shared/models/types';

const KEY = 'pcci.admin.v1';

const readStored = (): AdminUser | null => {
  // No token, no session (the API is what decides).
  if (!getToken('admin')) return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
};

export interface Toast {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

let admin: AdminUser | null = readStored();
let revision = 0;
let toast: Toast | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const setAdmin = (next: AdminUser | null) => {
  admin = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
  emit();
};

// An expired admin token sends the Secretariat back to the sign-in screen.
onTokenExpired((kind) => {
  if (kind !== 'admin' || !admin) return;
  adminLogout();
  setAdmin(null);
  notify('Your session expired. Please sign in again.', 'error');
});

/** Tell every admin screen that data changed. */
export const bumpAdmin = () => {
  revision += 1;
  emit();
};

let toastTimer: number | undefined;
export const notify = (text: string, tone: Toast['tone'] = 'success') => {
  toast = { id: Date.now(), text, tone };
  emit();
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast = null;
    emit();
  }, 4200);
};
export const dismissToast = () => {
  toast = null;
  emit();
};

export const useAdminToast = () => useSyncExternalStore(subscribe, () => toast);
export const useAdminRevision = () => useSyncExternalStore(subscribe, () => revision);

export const useAdminSession = () => {
  const user = useSyncExternalStore(subscribe, () => admin);
  const signIn = useCallback(async (email: string, password: string) => setAdmin(await adminLogin(email.trim(), password)), []);
  const signOut = useCallback(() => {
    adminLogout();
    setAdmin(null);
  }, []);
  return { user, signIn, signOut };
};

/**
 * Load admin data and reload it after any admin change. Unlike
 * useAsyncResource, old data stays on screen while it reloads (no flicker).
 * Leaving the screen cancels a request that is still running.
 */
export function useAdminData<T>(fetcher: (signal: AbortSignal) => Promise<T>, fallback: T, deps: unknown[] = []) {
  const rev = useAdminRevision();
  const [state, setState] = useState<{ data: T; isLoading: boolean; error: string | null }>({ data: fallback, isLoading: true, error: null });
  useEffect(() => {
    const ctrl = new AbortController();
    fetcher(ctrl.signal)
      .then((data) => !ctrl.signal.aborted && setState({ data, isLoading: false, error: null }))
      .catch((e: Error) => !ctrl.signal.aborted && !isAbort(e) && setState((s) => ({ ...s, isLoading: false, error: e.message })));
    return () => ctrl.abort();
    // fetcher is recreated each render; revision + deps decide when to reload
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rev, ...deps]);
  return state;
}

/**
 * An admin table loaded a batch at a time (the next batch when the table is
 * scrolled to its end). Starts again from the first batch after any admin
 * change, or when `deps` (tab, search) change.
 */
export function useAdminList<T>(fetchPage: (cursor: string | null, signal: AbortSignal) => Promise<ListPage<T>>, deps: unknown[]) {
  const rev = useAdminRevision();
  return useInfiniteList<T>(fetchPage, [rev, ...deps]);
}

/** Run an admin action: busy flag, toast on success or failure, reload screens. */
export const useAdminAction = () => {
  const [busy, setBusy] = useState<string | null>(null);
  const run = useCallback(async (key: string, fn: () => Promise<unknown>, success?: string): Promise<boolean> => {
    setBusy(key);
    try {
      await fn();
      if (success) notify(success);
      bumpAdmin();
      return true;
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Something went wrong.', 'error');
      return false;
    } finally {
      setBusy(null);
    }
  }, []);
  return { busy, run };
};
