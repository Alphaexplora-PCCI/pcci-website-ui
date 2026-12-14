import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * View helper for lazy loading: `ref` goes on an element, `inView` turns
 * true once it comes within `rootMargin` of the screen (and stays true, so
 * data that was loaded is never thrown away). Views pass `inView` to their
 * ViewModel as "you may load now".
 */
export const useInView = <T extends Element = HTMLDivElement>(rootMargin = '400px 0px') => {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  const observer = useRef<IntersectionObserver | null>(null);

  const ref = useCallback(
    (el: T | null) => {
      observer.current?.disconnect();
      if (!el || inView) return;
      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setInView(true);
            observer.current?.disconnect();
          }
        },
        { rootMargin },
      );
      observer.current.observe(el);
    },
    [inView, rootMargin],
  );

  useEffect(() => () => observer.current?.disconnect(), []);
  return { ref, inView };
};
