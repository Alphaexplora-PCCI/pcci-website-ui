import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import type { Milestone } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

/** Milestones on a vertical line that fills as you scroll. */
export const TimelineSection = ({ milestones }: { milestones: Milestone[] }) => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section className="bg-surface py-20 sm:py-24" aria-labelledby="timeline-title">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading id="timeline-title" eyebrow="Milestones" title="Our journey so far" />
        </div>
        <div className="relative lg:col-span-8">
          <div className="absolute bottom-2 left-[7px] top-2 w-px bg-line" aria-hidden />
          <motion.div style={{ scaleY }} className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gold-400" aria-hidden />
          <ol ref={ref} className="space-y-10">
            {milestones.map((m, i) => (
              <Reveal key={m.id} delay={i * 0.04}>
                <li className="relative pl-10">
                  <span className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-[3px] border-surface bg-navy-900 ring-1 ring-navy-900" />
                  <p className="text-sm font-bold text-royal-600">{m.when}</p>
                  <h3 className="mt-1 text-xl font-bold text-navy-900">{m.title}</h3>
                  <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate">{m.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
