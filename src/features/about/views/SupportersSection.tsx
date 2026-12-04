import type { Supporter } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

interface SupportersSectionProps {
  supporters: Supporter[];
  /** The event's own "thank you to our partners" poster, if there is one. */
  poster?: { src: string; caption: string } | null;
}

/** Partner brands set in type beside the event's real thank-you poster. */
export const SupportersSection = ({ supporters, poster }: SupportersSectionProps) => (
  <section className="bg-surface py-20 sm:py-28" aria-labelledby="supporters-title">
    <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
      {poster && (
        <Reveal className="lg:col-span-5">
          <figure>
            <div className="overflow-hidden rounded-[22px] bg-night shadow-[0_30px_60px_-30px_rgba(10,15,46,0.45)]">
              <img src={poster.src} alt={poster.caption} loading="lazy" decoding="async" width={800} height={1000} className="w-full" />
            </div>
            <figcaption className="mt-3 text-sm text-slate">{poster.caption}</figcaption>
          </figure>
        </Reveal>
      )}
      <div className={poster ? 'lg:col-span-7' : 'lg:col-span-12'}>
        <Reveal>
          <SectionHeading
            id="supporters-title"
            title="Thank you to the brands that support the chamber"
            intro="Partners of our General Membership Meeting — Business Leadership Night, “Leading Beyond Challenges: Adapt, Evolve, Succeed.”"
          />
        </Reveal>
        <Reveal delay={0.08}>
          {/* Names set in type, spaced apart — no boxes, no bullets */}
          <ul className="mt-10 -ml-1 flex flex-wrap gap-x-7 gap-y-3 font-display text-xl leading-snug font-bold sm:text-2xl">
            {supporters.map((s, i) => (
              <li key={s.id} title={s.kind} className={i % 3 === 1 ? 'text-cobalt' : 'text-night'}>
                {s.name}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  </section>
);
