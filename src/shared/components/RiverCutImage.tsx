import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useId, useMemo, useRef } from 'react';
import { riverCutPath } from '../utils/morph';

interface RiverCutImageProps {
  src: string;
  alt: string;
  className?: string;
  /** Curve depth at the start / end of the scroll range (0–1). */
  from?: number;
  to?: number;
  /** Above-the-fold images load eagerly; everything else lazily. */
  priority?: boolean;
  /** Tint the photo in brand colours so mixed photos look consistent. */
  duotone?: boolean;
  objectPosition?: string;
  width?: number;
  height?: number;
}

/**
 * A photo cropped by the seal's river curve. The curve deepens and the
 * photo slowly zooms as it scrolls — one of the site's morph effects.
 */
export const RiverCutImage = ({
  src,
  alt,
  className = '',
  from = 0.2,
  to = 1,
  priority = false,
  duotone = false,
  objectPosition = '50% 40%',
  width = 1200,
  height = 900,
}: RiverCutImageProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const [a, b] = useMemo(() => [riverCutPath(from), riverCutPath(to)], [from, to]);
  const d = useTransform(scrollYProgress, [0.15, 0.85], [a, b]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.14]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <clipPath id={`rc-${id}`} clipPathUnits="objectBoundingBox">
            {reduced ? <path d={b} /> : <motion.path d={d} />}
          </clipPath>
        </defs>
      </svg>
      <div className="relative h-full w-full overflow-hidden bg-navy-800" style={{ clipPath: `url(#rc-${id})` }}>
        <motion.img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          style={{ scale: reduced ? 1.04 : scale, objectPosition }}
          className={`h-full w-full object-cover ${duotone ? 'grayscale-[0.35] contrast-[1.05]' : ''}`}
        />
        {duotone && <div className="absolute inset-0 bg-cobalt mix-blend-multiply opacity-25" aria-hidden />}
      </div>
    </div>
  );
};
