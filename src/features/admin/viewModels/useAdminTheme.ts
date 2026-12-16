import { useEffect, useSyncExternalStore } from 'react';

/** What the Secretariat picked: always light, always dark, or follow the device. */
export type AdminThemeChoice = 'light' | 'dark' | 'system';

const KEY = 'pcci.admin.theme';
const media = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

const read = (): AdminThemeChoice => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
};

const resolve = (choice: AdminThemeChoice): 'light' | 'dark' => (choice === 'system' ? (media()?.matches ? 'dark' : 'light') : choice);

/** The admin's colours come from <html data-admin-theme="light|dark"> (index.css); index.html sets it before the first paint. */
const apply = (choice: AdminThemeChoice) => document.documentElement.setAttribute('data-admin-theme', resolve(choice));

// One choice for every admin tab in this browser; listeners re-render the switch.
let current: AdminThemeChoice = typeof window === 'undefined' ? 'system' : read();
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const setAdminTheme = (choice: AdminThemeChoice) => {
  current = choice;
  try {
    if (choice === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    /* not remembered; still applied for this visit */
  }
  apply(choice);
  listeners.forEach((fn) => fn());
};

/**
 * Light / Dark / Device for the whole admin, remembered in this browser.
 * "Device" follows the phone's or computer's setting, live.
 */
export const useAdminTheme = () => {
  const choice = useSyncExternalStore(subscribe, () => current, () => 'system' as AdminThemeChoice);
  useEffect(() => {
    apply(choice);
    const m = media();
    if (choice !== 'system' || !m) return;
    const follow = () => apply('system');
    m.addEventListener('change', follow);
    return () => m.removeEventListener('change', follow);
  }, [choice]);
  // Another admin tab changed it.
  useEffect(() => {
    const sync = (e: StorageEvent) => e.key === KEY && setAdminTheme(read());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  return { theme: choice, resolved: resolve(choice), setTheme: setAdminTheme };
};
