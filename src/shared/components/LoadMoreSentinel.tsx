import { useEffect, useRef, type ReactNode } from 'react';
import { Skel, SkeletonGroup } from './Skeleton';

interface LoadMoreSentinelProps {
  /** The list from the ViewModel (useInfiniteList). */
  list: { hasMore: boolean; isLoadingMore: boolean; loadMore: () => void; error: string | null; items: unknown[] };
  /** 'site' for the public website, 'admin' for the Secretariat panel. */
  tone?: 'site' | 'admin';
  className?: string;
  /** Skeleton rows shaped like the list's items, shown while the next batch loads. */
  placeholder?: ReactNode;
}

/**
 * Put under a list: when the visitor scrolls near it, the next batch is
 * asked for, and only then. If the screen is still not full after a batch
 * arrives, it asks again, so short lists fill the page on their own.
 */
export const LoadMoreSentinel = ({ list, tone = 'site', className = '', placeholder }: LoadMoreSentinelProps) => {
  const { hasMore, isLoadingMore, loadMore: onLoadMore } = list;
  // A failed first batch is the list's own error state; here only "couldn't load more".
  const error = list.items.length ? list.error : null;
  const el = useRef<HTMLDivElement>(null);
  const latest = useRef(onLoadMore);
  useEffect(() => {
    latest.current = onLoadMore;
  });

  useEffect(() => {
    if (!hasMore || isLoadingMore || error) return;
    const node = el.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    // A fresh observer after each batch fires at once if the end is still in view.
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && latest.current(), { rootMargin: '600px 0px' });
    io.observe(node);
    return () => io.disconnect();
  }, [hasMore, isLoadingMore, error]);

  if (!hasMore && !error) return null;
  const text = tone === 'admin' ? 'text-[13px] text-adm-muted' : 'text-sm text-slate';
  const link = tone === 'admin' ? 'text-adm-primary-text underline underline-offset-[3px]' : 'font-semibold text-royal-600 underline underline-offset-4';

  return (
    <div ref={el} className={`flex min-h-12 items-center justify-center py-4 ${className}`} aria-live="polite">
      {error ? (
        <p className={text}>
          Couldn’t load more.{' '}
          <button type="button" onClick={onLoadMore} className={link}>
            Try again
          </button>
        </p>
      ) : isLoadingMore ? (
        <div className="w-full">
          {placeholder ?? (
            <SkeletonGroup label="Loading more" className="space-y-3">
              <Skel className="h-12 w-full" />
              <Skel className="h-12 w-full" />
            </SkeletonGroup>
          )}
        </div>
      ) : (
        // Keyboard users and browsers without IntersectionObserver can still ask.
        <button type="button" onClick={onLoadMore} className={`${text} ${link} sr-only focus:not-sr-only`}>
          Show more
        </button>
      )}
    </div>
  );
};
