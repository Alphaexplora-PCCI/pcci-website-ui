import type { Officer } from '../../../shared/models/types';
import type { InfiniteList } from '../../../shared/hooks/useInfiniteList';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Notice } from '../../../shared/components/Notice';
import { Reveal } from '../../../shared/components/Reveal';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { seatIsPending } from '../viewModels/useAboutViewModel';

/**
 * One seat on the roster. While the name is pending, the position is the
 * headline; once the Secretariat enters a name, the person leads. (Whatever
 * the Secretariat edits, title or name, shows here right away.)
 */
const Seat = ({ o }: { o: Officer }) => (
  <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-5">
    {seatIsPending(o) ? (
      <>
        <span className="font-display text-2xl leading-tight font-bold text-night sm:text-[28px]">{o.position}</span>
        <span className="text-sm text-slate italic">Name to be announced</span>
      </>
    ) : (
      <>
        <span>
          <span className="block font-display text-2xl leading-tight font-bold text-night sm:text-[28px]">{o.name}</span>
          {o.company && <span className="block text-sm text-slate">{o.company}</span>}
        </span>
        <span className="text-sm font-semibold text-cobalt">{o.position}</span>
      </>
    )}
  </li>
);

const SeatSkeleton = () => (
  <li className="border-t border-line py-5" aria-hidden>
    <span className="block h-7 w-2/3 animate-pulse rounded bg-line/70" />
  </li>
);

/** Board of Directors & Officers as a printed roster; positions lead until names are confirmed. */
export const LeadershipSection = ({ officers, directors, isPlaceholder }: { officers: InfiniteList<Officer>; directors: InfiniteList<Officer>; isPlaceholder: boolean }) => {
  const pendingDirectors = directors.items.filter(seatIsPending);
  const namedDirectors = directors.items.filter((d) => !seatIsPending(d));

  return (
    <section id="leadership" className="scroll-mt-24 bg-surface py-20 sm:py-28" aria-labelledby="leadership-title">
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading id="leadership-title" title="Board of Directors & Officers" intro="The members elected to lead the chamber." />
            {isPlaceholder && (
              <Notice tone="sample" className="mt-6">
                Names, companies and photos will be supplied by the Secretariat.
              </Notice>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <Reveal>
            <h3 className="font-display text-lg font-bold text-cobalt">Officers</h3>
            <ul className="mt-3 border-b border-line">
              {officers.isLoading && [0, 1, 2].map((i) => <SeatSkeleton key={i} />)}
              {officers.items.map((o) => (
                <Seat key={o.id} o={o} />
              ))}
            </ul>
            {officers.error && !officers.items.length && <p className="mt-3 text-sm text-slate">{officers.error}</p>}
            <LoadMoreSentinel list={officers} />
          </Reveal>

          <Reveal delay={0.06} className="mt-12">
            <h3 className="font-display text-lg font-bold text-cobalt">Board of Directors</h3>
            <ul className="mt-3 border-b border-line">
              {directors.isLoading && [0, 1, 2].map((i) => <SeatSkeleton key={i} />)}
              {namedDirectors.map((o) => (
                <Seat key={o.id} o={o} />
              ))}
              {pendingDirectors.length > 0 && (
                <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-5">
                  <span className="font-display text-2xl leading-tight font-bold text-night sm:text-[28px]">
                    {pendingDirectors.length}{directors.hasMore ? '+' : ''} director {pendingDirectors.length === 1 ? 'seat' : 'seats'}
                  </span>
                  <span className="text-sm text-slate italic">Names to be announced</span>
                </li>
              )}
            </ul>
            {directors.error && !directors.items.length && <p className="mt-3 text-sm text-slate">{directors.error}</p>}
            <LoadMoreSentinel list={directors} />
          </Reveal>
        </div>
      </div>
    </section>
  );
};
