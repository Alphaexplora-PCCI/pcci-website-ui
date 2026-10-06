import type { Supporter } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

/** Partner brands, in a clean bordered grid. */
export const SupportersSection = ({ supporters }: { supporters: Supporter[] }) => (
  <section className="bg-surface py-20 sm:py-28" aria-labelledby="supporters-title">
    <div className="container-page">
      <Reveal>
        <SectionHeading
          id="supporters-title"
          align="center"
          eyebrow="Our partners"
          title="Thank you to the brands that support the chamber"
          intro="Partners of our General Membership Meeting — Business Leadership Night, “Leading Beyond Challenges: Adapt, Evolve, Succeed.”"
        />
      </Reveal>
      <Reveal delay={0.08}>
        <ul className="mt-12 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-3 lg:grid-cols-4">
          {supporters.map((s) => (
            <li key={s.id} className="-mb-px -mr-px flex min-h-24 flex-col justify-center border-b border-r border-line px-5 py-5">
              <span className="text-[15px] font-semibold leading-snug text-navy-900">{s.name}</span>
              <span className="mt-1 text-xs text-slate">{s.kind}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  </section>
);
