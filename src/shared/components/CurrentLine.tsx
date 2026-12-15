import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';
import { currentPath, type CurrentShape } from '../utils/morph';

interface CurrentLineProps {
  /** Shapes the line passes through while it crosses the screen. */
  shapes?: CurrentShape[];
  /** Stroke colour (CSS colour or variable). */
  color?: string;
  className?: string;
  strokeWidth?: number;
  /** Draw the line in as it enters the screen. */
  draw?: boolean;
}

/**
 * THE CURRENT, the site's signature element. One continuous line that
 * morphs between shapes taken from the seal (river → gear → stitch →
 * rising chart) as it scrolls through the viewport. Pure SVG; respects
 * reduced motion by showing the final shape, already drawn.
 */
export const CurrentLine = ({ shapes = ['river', 'gear'], color = 'var(--color-gold-400)', className = '', strokeWidth = 2.5, draw = true }: CurrentLineProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });

  const paths = useMemo(() => shapes.map((s) => currentPath(s)), [shapes]);
  const stops = useMemo(() => {
    if (paths.length === 1) return [0, 1];
    // Hold the first shape while entering, morph through the middle of the screen.
    return paths.map((_, i) => 0.2 + (i / (paths.length - 1)) * 0.55);
  }, [paths]);
  const values = paths.length === 1 ? [paths[0], paths[0]] : paths;
  const d = useTransform(scrollYProgress, stops, values);
  // Fully drawn soon after it comes on screen, even near the bottom of a page.
  const drawn = useTransform(scrollYProgress, [0.02, 0.25], [0, 1]);
  // The stroke doesn't scale with the screen (non-scaling-stroke), so on screens
  // wider than the 1440 drawing the line is longer than its own length of 1.
  // The dash runs up to 4× that, so it reaches the right edge on any screen.
  const dash = useTransform(drawn, (v) => (v >= 0.999 ? 'none' : `${v * 4} 4`));
  const path = useRef<SVGPathElement>(null);
  useEffect(() => {
    path.current?.setAttribute('pathLength', '1');
  }, [reduced]);

  return (
    <div ref={ref} className={`pointer-events-none w-full leading-[0] ${className}`} aria-hidden>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-full w-full overflow-visible">
        {reduced ? (
          <path d={paths[paths.length - 1]} fill="none" stroke={color} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <motion.path
            ref={path}
            d={d}
            style={draw ? { strokeDasharray: dash } : undefined}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
};
