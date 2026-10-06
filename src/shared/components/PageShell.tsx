import { motion } from 'motion/react';
import type { ReactNode } from 'react';

/** Wraps every page with a short, quiet fade between routes. */
export const PageShell = ({ children }: { children: ReactNode }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } }}
    exit={{ opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } }}
  >
    {children}
  </motion.div>
);
