import { useEffect, useRef } from 'react';

/**
 * Colour Bloom on phones: screens without hover can't "hover" a photo, so it
 * blooms (true colour) while it sits in the middle band of the screen. On
 * computers this does nothing; hover handles it. A view-level UI hook.
 */
export function useCenterBloom<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(hover: hover)').matches) return;
    const io = new IntersectionObserver(([entry]) => el.setAttribute('data-bloom', String(entry.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);
  return ref;
}
