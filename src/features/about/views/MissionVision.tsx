import { Compass, Eye, Landmark } from 'lucide-react';
import type { OrgStatement } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';
import { Notice } from '../../../shared/components/Notice';

/** Mission, vision, history and the PCCI national affiliation. */
export const MissionVision = ({ statement }: { statement: OrgStatement }) => (
  <section className="bg-surface py-20 sm:py-24" aria-labelledby="mv-title">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <SectionHeading id="mv-title" eyebrow="Mission & vision" title="Why the chamber exists" />
      {statement.isDraft && (
        <Notice tone="sample" className="mt-6">Draft wording — the mission, vision and history are for the Board’s review and approval.</Notice>
      )}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Reveal>
          <article className="h-full rounded-2xl border border-line border-t-4 border-t-gold-400 bg-white p-7">
            <Compass className="h-7 w-7 text-royal-600" strokeWidth={1.75} />
            <h3 className="mt-4 text-xl font-bold text-navy-900">Our mission</h3>
            <p className="mt-2 leading-relaxed text-slate">{statement.mission}</p>
          </article>
        </Reveal>
        <Reveal delay={0.06}>
          <article className="h-full rounded-2xl border border-line border-t-4 border-t-royal-600 bg-white p-7">
            <Eye className="h-7 w-7 text-royal-600" strokeWidth={1.75} />
            <h3 className="mt-4 text-xl font-bold text-navy-900">Our vision</h3>
            <p className="mt-2 leading-relaxed text-slate">{statement.vision}</p>
          </article>
        </Reveal>
      </div>
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h3 className="text-2xl font-bold text-navy-900">Our history</h3>
          <div className="mt-4 space-y-4 leading-relaxed text-slate">
            {statement.history.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
        <aside className="lg:col-span-5">
          <div className="rounded-2xl bg-navy-900 p-7 text-white">
            <Landmark className="h-7 w-7 text-gold-400" strokeWidth={1.75} />
            <h3 className="mt-4 text-lg font-bold">Part of PCCI National</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{statement.nationalAffiliation}</p>
          </div>
        </aside>
      </div>
    </div>
  </section>
);
