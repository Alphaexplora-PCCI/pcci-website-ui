import { useRef } from 'react';
import { Link } from 'react-router';
import { useAutoScroll } from '../../../shared/hooks/useAutoScroll';
import { useAffiliatesStripViewModel } from '../viewModels/useHomeViewModel';
import { initials } from '../../../shared/utils/format';

/** Institutional affiliates, a continuous marquee on a gold band. Drag or swipe to move it by hand. */
export const AffiliatesStrip = () => {
  const { affiliates } = useAffiliatesStripViewModel();
  const container = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLUListElement>(null);
  const copies = useAutoScroll({ container, track, set: firstSet });

  return (
    <section className="bg-gold-400 py-10 text-night sm:py-12" aria-labelledby="affiliates-strip-title">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col justify-between gap-2 px-5 sm:flex-row sm:items-center sm:px-8">
        <h2 id="affiliates-strip-title" className="font-display text-xl font-bold text-night sm:text-2xl">
          Working with institutional partners
        </h2>
        <Link to="/affiliates" className="text-sm font-bold text-night underline-offset-4 hover:underline">
          View all affiliates →
        </Link>
      </div>
      <div
        ref={container}
        role="region"
        aria-label="Institutional partners"
        className="mt-6 cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
      >
        <div ref={track} className="flex w-max will-change-transform">
          {Array.from({ length: copies }, (_, c) => (
            <ul key={c} ref={c === 0 ? firstSet : undefined} aria-hidden={c > 0 ? true : undefined} className="flex shrink-0">
              {affiliates.map((a) => (
                <li key={a.id} className="mr-3 flex shrink-0 items-center gap-3 rounded-full bg-paper py-2 pr-6 pl-2">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-night font-display text-sm font-bold text-gold-400">
                    {initials(a.shortName)}
                  </span>
                  <span>
                    <span className="block text-sm font-bold whitespace-nowrap text-night">{a.shortName}</span>
                    <span className="block text-xs whitespace-nowrap text-slate">{a.type}</span>
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
};
