/** A short gold curve taken from the seal's river — the site's small signature mark. */
export const RiverLine = ({ className = 'w-10' }: { className?: string }) => (
  <svg viewBox="0 0 40 8" className={`h-2 shrink-0 text-gold-400 ${className}`} fill="none" aria-hidden>
    <path d="M1 5.5C7 1.5 12 1.5 18 4.5S30 7.5 39 2.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
