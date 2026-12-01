import { motion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';

/** Wraps every page with a short fade; scrolls to #hash targets once content renders. */
export const PageShell = ({ children }: { children: ReactNode }) => {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 700);
    return () => window.clearTimeout(id);
  }, [hash]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } }}
      exit={{ opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } }}
    >
      {children}
    </motion.div>
  );
};
