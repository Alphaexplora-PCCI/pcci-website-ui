import type { OrgStatement } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { RiverCutImage } from '../../../shared/components/RiverCutImage';
import { Reveal } from '../../../shared/components/Reveal';
import { Notice } from '../../../shared/components/Notice';

export const MissionVision = ({ statement }: { statement: OrgStatement }) => (
  <section className="bg-surface py-20 sm:py-28" aria-labelledby="mv-title">
    <div className="container-page">
      <SectionHeading id="mv-title" title="Why the chamber exists" />

      {statement.isDraft && (
        <Notice tone="sample" className="mt-6">
          Draft wording: the mission, vision, and history are for the Board’s review and approval.
        </Notice>
      )}

      {/* Editorial Mission & Vision Split */}
      <div className="mt-12 grid border-y border-night/15 md:grid-cols-2">
        <Reveal className="py-10 md:pr-12">
          <h3 className="font-display text-xl font-bold text-cobalt">Our mission</h3>
          <p className="mt-4 font-display text-2xl leading-snug font-semibold tracking-tight text-night sm:text-[28px]">
            {statement.mission}
          </p>
        </Reveal>

        <Reveal
          delay={0.08}
          className="border-t border-night/15 py-10 md:border-t-0 md:border-l md:pl-12"
        >
          <h3 className="font-display text-xl font-bold text-cobalt">Our vision</h3>
          <p className="mt-4 font-display text-2xl leading-snug font-semibold tracking-tight text-night sm:text-[28px]">
            {statement.vision}
          </p>
        </Reveal>
      </div>

      {/* Asymmetric History + Sticky Photo */}
      <div className="mt-16 grid items-start gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-16">
        <div className={statement.photo ? 'lg:col-span-5' : 'max-w-3xl lg:col-span-12'}>
          <h3 className="font-display text-3xl font-extrabold tracking-tight text-night">
            Our history
          </h3>

          <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-ink/80">
            {statement.history.map((paragraph, i) => (
              <p
                key={`${i}-${paragraph.slice(0, 16)}`}
                className={i === 0 ? 'text-lg font-medium text-night/90' : undefined}
              >
                {paragraph}
              </p>
            ))}
          </div>

          <aside className="mt-10 border-l-2 border-cobalt pl-5">
            <h4 className="font-display text-base font-bold tracking-tight text-night">
              Part of PCCI National
            </h4>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate">
              {statement.nationalAffiliation}
            </p>
          </aside>
        </div>

        {statement.photo && (
          <Reveal delay={0.08} className="lg:sticky lg:top-28 lg:col-span-7">
            <figure>
              <RiverCutImage
                src={statement.photo.src}
                alt={statement.photo.caption}
                from={0.15}
                to={0.6}
                className="aspect-[4/3] w-full"
                objectPosition="50% 65%"
              />
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-t border-night/10 pt-3 text-sm text-slate">
                <span>{statement.photo.caption}</span>
              </figcaption>
            </figure>
          </Reveal>
        )}
      </div>
    </div>
  </section>
);
