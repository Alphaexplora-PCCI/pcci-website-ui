import { useState } from 'react';
import { useCenterBloom } from '../hooks/useCenterBloom';

/** The designed stand-in when there is no photo yet: night water, a gold glow, the title set large and faint. */
const CoverArt = ({ title }: { title?: string }) => (
  <div aria-hidden className="@container absolute inset-0 overflow-hidden bg-gradient-to-br from-navy-700 via-navy-900 to-night">
    <div className="absolute inset-0 [background-image:radial-gradient(ellipse_60%_55%_at_85%_100%,color-mix(in_srgb,var(--color-gold-400)_26%,transparent),transparent_70%),radial-gradient(ellipse_50%_60%_at_0%_0%,color-mix(in_srgb,var(--color-cobalt)_30%,transparent),transparent_70%)]" />
    <svg viewBox="0 0 200 200" className="absolute top-[60%] -right-[18%] w-[80%] -translate-y-1/2 text-white/[0.09]" fill="none" stroke="currentColor">
      <circle cx="100" cy="100" r="96" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="86" strokeWidth="1" />
      <circle cx="100" cy="100" r="54" strokeWidth="1" />
    </svg>
    {title && (
      <span className="absolute inset-x-[7%] top-[8%] line-clamp-3 font-display text-[clamp(0.9rem,14cqw,7rem)] leading-[0.9] font-extrabold text-white/[0.16]">{title}</span>
    )}
  </div>
);

interface CoverProps {
  src?: string | null;
  alt?: string;
  /** Set into the stand-in art when there is no photo. */
  title?: string;
  className?: string;
  imgClassName?: string;
  /** hover: a light tint (about 8 %) at rest, true colour on hover/focus (or mid-screen on phones). always: true colour. */
  bloom?: 'hover' | 'always';
  /** bottom: for a title over the photo. hero: for a full-screen header. */
  scrim?: 'none' | 'bottom' | 'hero';
  priority?: boolean;
  /** View-transition name, so a card's photo can morph into the page it opens. */
  vtName?: string;
}

/**
 * A photo frame for the Media gallery: Colour Bloom (a light tint → true colour),
 * an optional scrim for text, and designed art when the photo is missing or
 * fails to load.
 */
export const Cover = ({ src, alt = '', title, className = '', imgClassName = '', bloom = 'hover', scrim = 'none', priority = false, vtName }: CoverProps) => {
  const ref = useCenterBloom<HTMLDivElement>(bloom === 'hover');
  const [failedSrc, setFailedSrc] = useState<string>();
  const real = src && failedSrc !== src ? src : undefined;
  return (
    <div
      ref={ref}
      data-cover=""
      className={`relative overflow-hidden bg-night ${bloom === 'hover' ? 'duotone' : ''} ${className}`}
      style={vtName ? { viewTransitionName: vtName } : undefined}
    >
      <CoverArt title={title} />
      {real && (
        <img
          src={real}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          draggable={false}
          onError={() => setFailedSrc(real)}
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-current group-hover:scale-[1.04] motion-reduce:transition-none ${imgClassName}`}
        />
      )}
      {scrim === 'bottom' && <div aria-hidden className="absolute inset-0 z-[2] bg-gradient-to-t from-night via-night/45 to-transparent" />}
      {scrim === 'hero' && (
        <div aria-hidden className="absolute inset-0 z-[2]">
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-night/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-night/75 via-night/20 to-transparent" />
        </div>
      )}
    </div>
  );
};
