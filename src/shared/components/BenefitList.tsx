import { MEMBER_BENEFITS } from '../models/content/benefits';
import { Reveal } from './Reveal';

/**
 * The chamber's core services as a numbered ledger: number, title and
 * description on thin rules (the brand's ruled lists, not boxes or icon
 * tiles). `only` picks some of them, in that order.
 */
export const BenefitList = ({ only, className = '' }: { only?: string[]; className?: string }) => {
  const items = only ? only.flatMap((id) => MEMBER_BENEFITS.filter((b) => b.id === id)) : MEMBER_BENEFITS;
  return (
    <ol className={`border-b border-night/15 ${className}`}>
      {items.map((b, i) => (
        <li key={b.id} className="border-t border-night/15">
          <Reveal delay={Math.min(i, 5) * 0.04} y={10}>
            <div className="group grid grid-cols-[3.25rem_1fr] items-baseline gap-x-4 gap-y-2 py-6 sm:grid-cols-[4.5rem_1fr] sm:gap-x-6 lg:grid-cols-[4.5rem_minmax(0,17rem)_1fr] lg:items-start lg:py-7">
              <span className="font-display text-3xl leading-none font-extrabold text-cobalt transition-colors group-hover:text-night sm:text-5xl" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="font-display text-xl leading-snug font-bold text-night sm:text-2xl lg:pt-1">{b.title}</h3>
              <p className="col-span-2 leading-relaxed text-slate sm:col-span-1 sm:col-start-2 lg:col-start-3 lg:pt-1.5">{b.body}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
};
