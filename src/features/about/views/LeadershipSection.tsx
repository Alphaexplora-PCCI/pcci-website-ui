import type { Officer } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Notice } from '../../../shared/components/Notice';
import { Reveal } from '../../../shared/components/Reveal';

/**
 * One seat on the roster. While names are pending, the position is the
 * headline; once the Secretariat supplies names, the person leads.
 */
const Seat = ({ o }: { o: Officer }) => (
  <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-5">
    {o.isPlaceholder ? (
      <>
        <span className="font-display text-2xl leading-tight font-bold text-night sm:text-[28px]">{o.position}</span>
        <span className="text-sm text-slate italic">Name to be announced</span>
      </>
    ) : (
      <>
        <span>
          <span className="block font-display text-2xl leading-tight font-bold text-night sm:text-[28px]">{o.name}</span>
          <span className="block text-sm text-slate">{o.company}</span>
        </span>
        <span className="text-sm font-semibold text-cobalt">{o.position}</span>
      </>
    )}
  </li>
);

/** Board of Directors & Officers as a printed roster — positions lead until names are confirmed. */
export const LeadershipSection = ({ officers, directors, isPlaceholder }: { officers: Officer[]; directors: Officer[]; isPlaceholder: boolean }) => {
  const pendingDirectors = directors.filter((d) => d.isPlaceholder);
  const namedDirectors = directors.filter((d) => !d.isPlaceholder);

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
              {officers.map((o) => (
                <Seat key={o.id} o={o} />
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.06} className="mt-12">
            <h3 className="font-display text-lg font-bold text-cobalt">Board of Directors</h3>
            <ul className="mt-3 border-b border-line">
              {namedDirectors.map((o) => (
                <Seat key={o.id} o={o} />
              ))}
              {pendingDirectors.length > 0 && (
                <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-5">
                  <span className="font-display text-2xl leading-tight font-bold text-night sm:text-[28px]">
                    {pendingDirectors.length} director {pendingDirectors.length === 1 ? 'seat' : 'seats'}
                  </span>
                  <span className="text-sm text-slate italic">Names to be announced</span>
                </li>
              )}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
