import { motion, useScroll, useTransform } from 'motion/react';
import { useMemo } from 'react';
import { gearPath } from '../utils/morph';

interface GearProps {
  size?: number | string;
  className?: string;
  /** Degrees rotated across a full page scroll (keep small — it's a watermark) */
  turns?: number;
}

/** The seal's gear, used as a faint watermark. Turns slightly with scroll. */
export const Gear = ({ size = 200, className = '', turns = 60 }: GearProps) => {
  const { scrollYProgress } = useScroll();
  const rotate = useTransform(scrollYProgress, [0, 1], [0, turns]);
  const d = useMemo(() => gearPath(10), []);
  return (
    <motion.svg viewBox="0 0 200 200" style={{ width: size, height: size, rotate }} className={className} aria-hidden>
      <path d={d} fill="currentColor" fillRule="evenodd" />
    </motion.svg>
  );
};
