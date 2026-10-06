/** Motion presets shared by every feature. */
import type { Transition, Variants } from 'motion/react';

export const easeStitch = [0.22, 1, 0.36, 1] as const;

export const springSoft: Transition = { type: 'spring', stiffness: 120, damping: 20, mass: 0.6 };
export const springSnappy: Transition = { type: 'spring', stiffness: 420, damping: 30 };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: easeStitch } },
};

export const stagger = (staggerChildren = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
});

export const wordReveal: Variants = {
  hidden: { y: '110%', rotate: 4 },
  show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: easeStitch } },
};

export const inViewOnce = { once: true, margin: '0px 0px -12% 0px' } as const;
