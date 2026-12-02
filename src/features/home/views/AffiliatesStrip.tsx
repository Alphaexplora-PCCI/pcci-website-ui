import { Link } from 'react-router';
import type { Affiliate } from '../../../shared/models/types';
import { initials } from '../../../shared/utils/format';

/** Institutional affiliates "logo" strip — scrolls gently, pauses on hover. */
export const AffiliatesStrip = ({ affiliates }: { affiliates: Affiliate[] }) => {
  const row = (suffix: string) =>
    affiliates.map((a) => (
    <li key={a.id + suffix} aria-hidden={suffix ? true : undefined} className="mr-4 flex shrink-0 items-center gap-3 rounded-xl border border-line bg-white px-5 py-3">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-royal-50 text-sm font-bold text-royal-600">{initials(a.shortName)}</span>
      <span>
        <span className="block whitespace-nowrap text-sm font-bold text-navy-900">{a.shortName}</span>
        <span className="block whitespace-nowrap text-xs text-slate">{a.type}</span>
      </span>
    </li>
    ));

  return (
    <section className="border-y border-line bg-surface py-12" aria-labelledby="affiliates-strip-title">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col justify-between gap-2 px-5 sm:flex-row sm:items-center sm:px-8">
        <h2 id="affiliates-strip-title" className="text-sm font-semibold tracking-wide text-slate uppercase">
          Working with institutional partners
        </h2>
        <Link to="/affiliates" className="text-sm font-semibold text-royal-600 hover:text-navy-900">
          View all affiliates →
        </Link>
      </div>
      <div className="group mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <ul className="flex w-max animate-[marquee_45s_linear_infinite] group-hover:[animation-play-state:paused]">
          {row('')}
          {row('-dup')}
        </ul>
      </div>
    </section>
  );
};
