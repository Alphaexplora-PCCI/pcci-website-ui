import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbort, type ListPage } from '../models/http';

export interface InfiniteList<T> {
  items: T[];
  /** First batch is loading (nothing to show yet). */
  isLoading: boolean;
  /** A further batch is loading (items stay on screen). */
  isLoadingMore: boolean;
  hasMore: boolean;
  /** How many match in all, when the API counts them. */
  total: number | null;
  /** The meta block of the latest batch (some lists send extra figures there). */
  meta: ListPage<T>['meta'] | null;
  error: string | null;
  /** Ask for the next batch. Safe to call repeatedly; extra calls are ignored. */
  loadMore: () => void;
  /** Replace one item in place (after an edit) without reloading the list. */
  replace: (match: (item: T) => boolean, next: T) => void;
}

interface Options {
  /** Nothing is fetched until this is true (lazy loading). Defaults to true. */
  enabled?: boolean;
  errorMessage?: string;
}

/**
 * A list loaded one batch at a time (cursor pagination). The first batch
 * loads when the list is shown; each next batch only when the view asks
 * for it (the visitor scrolls near the end). Changing `deps` (filters,
 * search) starts again from the first batch and cancels any request still
 * running for the old filters. For ViewModels.
 */
export function useInfiniteList<T>(
  fetchPage: (cursor: string | null, signal: AbortSignal) => Promise<ListPage<T>>,
  deps: unknown[],
  { enabled = true, errorMessage = 'Could not load this list.' }: Options = {},
): InfiniteList<T> {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState<number | null>(null);
  const [meta, setMeta] = useState<ListPage<T>['meta'] | null>(null);
  const [isLoading, setIsLoading] = useState(enabled);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastDeps, setLastDeps] = useState(deps);
  const [wasEnabled, setWasEnabled] = useState(enabled);
  const inFlight = useRef<AbortController | null>(null);
  const fetchRef = useRef(fetchPage);
  useEffect(() => {
    fetchRef.current = fetchPage;
  });

  // New filters (or loading switched on): back to "loading the first batch".
  // A render-phase update, so the old rows never flash under the new filters.
  if (deps.length !== lastDeps.length || deps.some((d, i) => d !== lastDeps[i]) || enabled !== wasEnabled) {
    setLastDeps(deps);
    setWasEnabled(enabled);
    setIsLoading(enabled);
    setIsLoadingMore(false);
    setError(null);
  }

  // First batch: whenever the filters change (or loading is switched on).
  useEffect(() => {
    if (!enabled) return;
    inFlight.current?.abort();
    const ctrl = new AbortController();
    inFlight.current = ctrl;
    fetchRef
      .current(null, ctrl.signal)
      .then((page) => {
        if (ctrl.signal.aborted) return;
        setItems(page.items);
        setCursor(page.nextCursor);
        setHasMore(Boolean(page.nextCursor));
        setTotal(page.total);
        setMeta(page.meta);
        setIsLoading(false);
      })
      .catch((e) => {
        if (ctrl.signal.aborted || isAbort(e)) return;
        setItems([]);
        setHasMore(false);
        setError(e instanceof Error && e.message ? e.message : errorMessage);
        setIsLoading(false);
      });
    return () => ctrl.abort();
    // deps decide when to start over; the fetcher is read from a ref
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  const loadMore = useCallback(() => {
    if (!hasMore || !cursor || isLoading || isLoadingMore) return;
    const ctrl = new AbortController();
    inFlight.current = ctrl;
    setError(null);
    setIsLoadingMore(true);
    fetchRef
      .current(cursor, ctrl.signal)
      .then((page) => {
        if (ctrl.signal.aborted) return;
        setItems((prev) => [...prev, ...page.items]);
        setCursor(page.nextCursor);
        setHasMore(Boolean(page.nextCursor));
        if (page.total !== null) setTotal(page.total);
        setMeta(page.meta);
        setIsLoadingMore(false);
      })
      .catch((e) => {
        if (ctrl.signal.aborted || isAbort(e)) return;
        setError(e instanceof Error && e.message ? e.message : errorMessage);
        setIsLoadingMore(false);
      });
  }, [hasMore, cursor, isLoading, isLoadingMore, errorMessage]);

  // Leaving the screen cancels whatever is still loading.
  useEffect(() => () => inFlight.current?.abort(), []);

  const replace = useCallback((match: (item: T) => boolean, next: T) => setItems((prev) => prev.map((x) => (match(x) ? next : x))), []);

  return { items, isLoading, isLoadingMore, hasMore, total, meta, error, loadMore, replace };
}
