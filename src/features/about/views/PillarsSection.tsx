import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import type { Pillar } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { CTAButton } from '../../../shared/components/CTAButton';
import { LedgerItem, LedgerList } from '../../../shared/components/Ledger';

/**
 * What the chamber does — four programmes as a numbered ledger. A gold rule
 * fills down the left edge as you read (scroll-linked).
 */
export const PillarsSection = ({ pillars }: { pillars: Pillar[] }) => {
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section className="bg-paper py-20 sm:py-28" aria-labelledby="pillars-title">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              id="pillars-title"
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

        <div ref={listRef} className="relative lg:col-span-8">
          <motion.div style={{ scaleY }} className="absolute top-0 bottom-0 -left-3 hidden w-[3px] origin-top rounded-full bg-gold-400 sm:block" aria-hidden />
          <LedgerList>
            {pillars.map((p, i) => (
              <LedgerItem key={p.id} index={i + 1} delay={i * 0.04} title={p.title}>
                <p>{p.body}</p>
                <p className="mt-2 text-ink">{p.points.join(' · ')}</p>
              </LedgerItem>
            ))}
          </LedgerList>
        </div>
      </div>
    </section>
  );
};
