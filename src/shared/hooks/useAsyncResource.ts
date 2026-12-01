import { useEffect, useState } from 'react';

interface AsyncState<T> {
  data: T;
  isLoading: boolean;
  error: string | null;
}

/**
 * Small helper ViewModels use to load Model data.
 * `fallback` is returned while loading so Views never deal with undefined.
 * Pass `deps` (e.g. a route slug) to reload when they change.
 */
export function useAsyncResource<T>(
  fetcher: () => Promise<T>,
  fallback: T,
  errorMessage = 'Something went wrong.',
  deps: unknown[] = [],
): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: fallback, isLoading: true, error: null });
  const [lastDeps, setLastDeps] = useState(deps);

  // Reset to loading when deps change (render-phase update, no effect cascade).
  if (deps.length !== lastDeps.length || deps.some((d, i) => d !== lastDeps[i])) {
    setLastDeps(deps);
    setState({ data: fallback, isLoading: true, error: null });
  }

  useEffect(() => {
    let alive = true;
    fetcher()
      .then((data) => alive && setState({ data, isLoading: false, error: null }))
      .catch(() => alive && setState((s) => ({ ...s, isLoading: false, error: errorMessage })));
    return () => {
      alive = false;
    };
    // fetcher is recreated each render; deps decide when to refetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
