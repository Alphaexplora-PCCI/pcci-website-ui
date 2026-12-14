import { useEffect, useState } from 'react';
import { isAbort } from '../models/http';

interface AsyncState<T> {
  data: T;
  isLoading: boolean;
  error: string | null;
}

interface Options {
  /**
   * Lazy loading: nothing is fetched until this is true (e.g. the section
   * has scrolled into view). Defaults to true.
   */
  enabled?: boolean;
}

/**
 * Small helper ViewModels use to load Model data.
 * `fallback` is returned while loading so Views never deal with undefined.
 * Pass `deps` (e.g. a route slug) to reload when they change. The fetcher
 * gets an AbortSignal: leaving the screen (or changing deps) cancels the
 * request instead of finishing work nobody will see.
 */
export function useAsyncResource<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  fallback: T,
  errorMessage = 'Something went wrong.',
  deps: unknown[] = [],
  { enabled = true }: Options = {},
): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: fallback, isLoading: enabled, error: null });
  const [lastDeps, setLastDeps] = useState(deps);
  const [wasEnabled, setWasEnabled] = useState(enabled);

  // Reset to loading when deps change or loading is switched on (render-phase update, no effect cascade).
  if (deps.length !== lastDeps.length || deps.some((d, i) => d !== lastDeps[i]) || enabled !== wasEnabled) {
    setLastDeps(deps);
    setWasEnabled(enabled);
    setState({ data: fallback, isLoading: enabled, error: null });
  }

  useEffect(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    fetcher(ctrl.signal)
      .then((data) => !ctrl.signal.aborted && setState({ data, isLoading: false, error: null }))
      .catch((e) => !ctrl.signal.aborted && !isAbort(e) && setState((s) => ({ ...s, isLoading: false, error: errorMessage })));
    return () => ctrl.abort();
    // fetcher is recreated each render; deps decide when to refetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  return state;
}
