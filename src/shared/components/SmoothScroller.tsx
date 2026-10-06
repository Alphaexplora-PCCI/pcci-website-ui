import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import type { ReactNode } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';

/** Lenis smooth scrolling (desktop wheel). Touch devices keep native scroll. */
export const SmoothScroller = ({ children }: { children: ReactNode }) => {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true }}>
      {children}
    </ReactLenis>
  );
};
