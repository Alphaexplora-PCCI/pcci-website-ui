import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

interface WhenVisibleProps {
  children: ReactNode;
  /** Space reserved before the content loads, so the page doesn't jump. */
  minHeight?: string;
  /** How early to start loading, before the block reaches the screen. */
  rootMargin?: string;
  className?: string;
}

/**
 * Renders its children only when the block gets near the viewport. Put a
 * React.lazy() section inside it and that section's code (and images)
 * are fetched only when the visitor scrolls towards it.
 */
export const WhenVisible = ({ children, minHeight = '60vh', rootMargin = '600px 0px', className = '' }: WhenVisibleProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible, rootMargin]);

  const placeholder = <div style={{ minHeight }} aria-hidden />;
  return (
    <div ref={ref} className={className}>
      {visible ? <Suspense fallback={placeholder}>{children}</Suspense> : placeholder}
    </div>
  );
};
