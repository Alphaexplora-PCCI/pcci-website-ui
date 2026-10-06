import type { Officer } from '../../../shared/models/types';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';
import { User } from 'lucide-react';

/** Board of trustees (placeholder until the chamber supplies names/photos). */
export const BoardSection = ({ officers, isPlaceholder }: { officers: Officer[]; isPlaceholder: boolean }) => (
  <section className="bg-white py-20 sm:py-24" aria-labelledby="board-title">
    <div className="container-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading id="board-title" eyebrow="Leadership" title="Board of Trustees" />
        {isPlaceholder && <PlaceholderBadge label="Names to be confirmed" className="text-slate" />}
      </div>
      <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
        {officers.map((o, i) => (
          <Reveal key={o.id} delay={i * 0.04}>
            <figure>
              <div className="grid aspect-[4/5] place-items-center rounded-2xl bg-surface ring-1 ring-line">
                <User className="h-10 w-10 text-slate/40" strokeWidth={1.5} />
              </div>
              <figcaption className="mt-3">
                <p className="font-semibold text-navy-900">{o.name}</p>
                <p className="text-sm text-slate">{o.role}</p>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
