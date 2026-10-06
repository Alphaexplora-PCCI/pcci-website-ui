import { motion, useScroll, useSpring } from 'motion/react';

/** Thin gold reading-progress bar at the very top. */
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5" aria-hidden>
      <motion.div style={{ scaleX }} className="h-full origin-left bg-gold-400" />
    </div>
  );
};
