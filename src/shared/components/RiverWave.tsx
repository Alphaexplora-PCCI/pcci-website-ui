import { motion, useScroll, useTransform } from 'motion/react';
import { useMemo, useRef } from 'react';
import { wavePath } from '../utils/morph';

interface RiverWaveProps {
  /** Colour of the shape below the curve (the next section's background). */
  fill: string;
  className?: string;
  /** Show the thin gold river line along the curve */
  line?: boolean;
}

/**
 * A gentle curved edge between sections, taken from the seal's river.
 * The curve eases between two shapes as it scrolls past — subtle, not wavy.
 */
export const RiverWave = ({ fill, className = '', line = false }: RiverWaveProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const [a, b] = useMemo(
    () => [wavePath({ height: 80, amp: 14, phase: 0.4, segments: 2 }), wavePath({ height: 80, amp: 20, phase: 1.4, segments: 2 })],
    [],
  );
  const d = useTransform(scrollYProgress, [0, 1], [a, b]);
  const lineD = useTransform(d, (v) => v.split(' L')[0]);

  return (
    <div ref={ref} className={`pointer-events-none relative w-full leading-[0] ${className}`} aria-hidden>
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-10 w-full sm:h-16 lg:h-20">
        <motion.path d={d} fill={fill} />
        {line && (
          <motion.path d={lineD} fill="none" stroke="var(--color-gold-400)" strokeWidth={2} vectorEffect="non-scaling-stroke" transform="translate(0 -8)" />
        )}
      </svg>
    </div>
  );
};
