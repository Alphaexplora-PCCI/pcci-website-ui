import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

/**
 * THE LEDGER — the site's signature list: numbered rows on thin rules.
 * Used for quick actions, members, committees, programmes, partners and
 * files instead of card grids. Linked rows fill with cobalt on hover.
 */
export const LedgerList = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <ol className={`border-b border-line ${className}`}>{children}</ol>
);

interface LedgerItemProps {
  index: number;
  title: ReactNode;
  /** Makes the whole row a link with the cobalt sweep. */
  to?: string;
  /** Body under the title. In linked rows, add group-hover:text-white/… to stay readable. */
  children?: ReactNode;
  /** Something on the right (button, status). Linked rows get an arrow automatically. */
  aside?: ReactNode;
  delay?: number;
}

export const LedgerItem = ({ index, title, to, children, aside, delay = 0 }: LedgerItemProps) => {
  const body = (
    <>
      {to && (
        <span
          aria-hidden
          className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-2xl bg-cobalt transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
        />
      )}
      <span className="w-7 shrink-0 pt-1.5 font-display text-sm font-bold text-slate transition-colors group-hover:text-white/60">
        {String(index).padStart(2, '0')}
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[22px] leading-tight font-bold text-night transition-colors group-hover:text-white sm:text-[26px]">{title}</div>
        {children && <div className="mt-2 text-[15px] leading-relaxed text-slate transition-colors group-hover:text-white/80">{children}</div>}
      </div>
      {aside}
      {to && (
        <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-night/15 text-night transition-all duration-300 group-hover:translate-x-1 group-hover:border-transparent group-hover:bg-gold-400">
          <ArrowRight className="h-4 w-4" />
        </span>
      )}
    </>
  );
  const cls = 'relative isolate flex items-start gap-4 px-1 py-6 sm:gap-6 sm:px-4';
  return (
    <li className="border-t border-line">
      <Reveal delay={delay}>
        {to ? (
          <Link to={to} className={`group overflow-hidden ${cls}`}>
            {body}
          </Link>
        ) : (
          <div className={cls}>{body}</div>
        )}
      </Reveal>
    </li>
  );
};
