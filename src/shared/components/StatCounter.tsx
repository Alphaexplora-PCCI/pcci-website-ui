import { animate, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface StatCounterProps {
  value: number;
  suffix?: string;
  /** Render without thousands separator (e.g. years) */
  plain?: boolean;
  className?: string;
}

/** Counts up once when it enters the viewport. */
export const StatCounter = ({ value, suffix = '', plain = false, className = '' }: StatCounterProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const [n, setN] = useState(plain ? Math.max(0, value - 40) : 0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(plain ? Math.max(0, value - 40) : 0, value, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, plain]);

  return (
    <span ref={ref} className={className}>
      {plain ? n : n.toLocaleString('en-PH')}
      {suffix}
    </span>
  );
};
