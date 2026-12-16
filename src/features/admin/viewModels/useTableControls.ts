import { useEffect, useMemo, useState } from 'react';

/**
 * Which optional columns of an admin table are shown, remembered in this
 * browser (per table). Storage can be unavailable; the defaults are used then.
 */
export const useColumnChoice = <T extends string>(table: string, optional: readonly T[]) => {
  const key = `pcci.admin.cols.${table}`;
  const [hidden, setHidden] = useState<T[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown;
      return Array.isArray(saved) ? (saved.filter((c) => optional.includes(c as T)) as T[]) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(hidden));
    } catch {
      /* not remembered */
    }
  }, [key, hidden]);
  const shows = (c: T) => !hidden.includes(c);
  const toggle = (c: T) => setHidden((h) => (h.includes(c) ? h.filter((x) => x !== c) : [...h, c]));
  return { shows, toggle, hiddenCount: hidden.length };
};

/** Ticked rows on the page on screen; cleared whenever the page changes. */
export const useRowSelection = (pageKey: string, ids: string[]) => {
  const [picked, setPicked] = useState<{ key: string; ids: string[] }>({ key: pageKey, ids: [] });
  const current = useMemo(() => (picked.key === pageKey ? picked.ids.filter((id) => ids.includes(id)) : []), [picked, pageKey, ids]);
  const set = (next: string[]) => setPicked({ key: pageKey, ids: next });
  return {
    ids: current,
    has: (id: string) => current.includes(id),
    toggle: (id: string, on: boolean) => set(on ? [...current, id] : current.filter((x) => x !== id)),
    all: ids.length > 0 && current.length === ids.length,
    some: current.length > 0,
    setAll: (on: boolean) => set(on ? ids : []),
    clear: () => set([]),
  };
};
