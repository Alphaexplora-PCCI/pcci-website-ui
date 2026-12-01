import { User } from 'lucide-react';
import type { Officer } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Notice } from '../../../shared/components/Notice';
import { Reveal } from '../../../shared/components/Reveal';

const OfficerCard = ({ o }: { o: Officer }) => (
  <figure className="h-full overflow-hidden rounded-2xl border border-line bg-white">
    <div className="grid aspect-[4/3] place-items-center bg-surface">
      {o.photoUrl ? <img src={o.photoUrl} alt={o.name} className="h-full w-full object-cover" /> : <User className="h-12 w-12 text-slate/35" strokeWidth={1.4} />}
    </div>
    <figcaption className="p-5">
      <p className="text-xs font-semibold tracking-wide text-royal-600 uppercase">{o.position}</p>
      <p className="mt-1 font-bold text-navy-900">{o.name}</p>
      <p className="text-sm text-slate">{o.company}</p>
    </figcaption>
  </figure>
);

/** Board of Directors & Officers. */
export const LeadershipSection = ({ officers, directors, isPlaceholder }: { officers: Officer[]; directors: Officer[]; isPlaceholder: boolean }) => (
  <section id="leadership" className="scroll-mt-24 bg-surface py-20 sm:py-24" aria-labelledby="leadership-title">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <SectionHeading id="leadership-title" eyebrow="Leadership" title="Board of Directors & Officers" intro="The members elected to lead the chamber." />
      {isPlaceholder && <Notice tone="sample" className="mt-6">Names, companies and photos will be supplied by the Secretariat.</Notice>}
      <h3 className="mt-10 text-lg font-bold text-navy-900">Officers</h3>
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {officers.map((o, i) => (
          <Reveal key={o.id} delay={(i % 6) * 0.04}>
            <OfficerCard o={o} />
          </Reveal>
        ))}
      </div>
      <h3 className="mt-12 text-lg font-bold text-navy-900">Board of Directors</h3>
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        {directors.map((o, i) => (
          <Reveal key={o.id} delay={(i % 4) * 0.04}>
            <OfficerCard o={o} />
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
