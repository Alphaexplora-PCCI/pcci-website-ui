import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import { Check, HeartHandshake, Megaphone, TrendingUp, Users } from 'lucide-react';
import type { Pillar } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Reveal } from '../../../shared/components/Reveal';

const ICONS: Record<string, typeof Users> = { connect: Users, grow: TrendingUp, advocate: Megaphone, give: HeartHandshake };

/** What the chamber does — four programmes, with a progress line that fills as you read. */
export const PillarsSection = ({ pillars }: { pillars: Pillar[] }) => {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section className="bg-surface py-20 sm:py-28" aria-labelledby="pillars-title">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              id="pillars-title"
              eyebrow="What we do"
              title="Four ways the chamber supports its members."
              intro="Membership gives you a network, practical learning, a stronger voice and a way to give back to the city."
            />
            <div className="mt-8">
              <CTAButton to="/join" tone="navy">
                Become a member
              </CTAButton>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-8">
          <div className="absolute bottom-0 left-[21px] top-0 hidden w-px bg-line sm:block" aria-hidden />
          <motion.div style={{ scaleY }} className="absolute bottom-0 left-[21px] top-0 hidden w-px origin-top bg-gold-400 sm:block" aria-hidden />
          <ol ref={listRef} className="space-y-4">
            {pillars.map((p, i) => {
              const Icon = ICONS[p.id] ?? Users;
              return (
                <Reveal key={p.id} delay={i * 0.04}>
                  <li className="relative flex gap-5 sm:gap-7">
                    <span className="relative z-10 hidden h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-navy-900 shadow-sm sm:grid">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex-1 rounded-2xl border border-line bg-white p-6 sm:p-7">
                      <p className="flex items-center gap-2 text-xs font-bold text-slate">
                        <Icon className="h-4 w-4 text-royal-600 sm:hidden" />
                        {p.index}
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-navy-900 sm:text-2xl">{p.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-slate sm:text-base">{p.body}</p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {p.points.map((pt) => (
                          <li key={pt} className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3 py-1.5 text-sm font-medium text-ink">
                            <Check className="h-3.5 w-3.5 text-green-700" />
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};
