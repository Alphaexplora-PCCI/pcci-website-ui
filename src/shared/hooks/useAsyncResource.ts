import { useEffect, useState } from 'react';

interface AsyncState<T> {
  data: T;
  isLoading: boolean;
  error: string | null;
}

/**
 * Small helper ViewModels use to load Model data.
 * `fallback` is returned while loading so Views never deal with undefined.
 */
export function useAsyncResource<T>(fetcher: () => Promise<T>, fallback: T, errorMessage = 'Something went wrong.'): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: fallback, isLoading: true, error: null });

  useEffect(() => {
    let alive = true;
    fetcher()
      .then((data) => alive && setState({ data, isLoading: false, error: null }))
      .catch(() => alive && setState((s) => ({ ...s, isLoading: false, error: errorMessage })));
    return () => {
      alive = false;
    };
    // fetcher is a stable module-level function from apiService
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}
