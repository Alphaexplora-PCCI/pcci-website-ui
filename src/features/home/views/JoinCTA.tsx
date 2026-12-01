import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Gear } from '../../../shared/components/Gear';
import { RiverLine } from '../../../shared/components/RiverLine';

const STEPS = [
  { t: 'Apply online', b: 'Choose your tier and upload your DTI/SEC, Mayor’s Permit and BIR 2303.' },
  { t: 'Committee review', b: 'The Membership Committee reviews your documents.' },
  { t: 'Pay your dues', b: 'Once approved, you receive a secure payment link.' },
  { t: 'Welcome aboard', b: 'Your profile goes live in the directory and your digital member ID is unlocked.' },
];

/** Membership band: its frame widens from an inset card to full width as it scrolls in. */
export const JoinCTA = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ['inset(0% 5% 0% 5% round 28px)', 'inset(0% 0% 0% 0% round 0px)']);

  return (
    <section ref={ref} className="bg-white py-16 sm:py-20" aria-labelledby="join-title">
      <motion.div style={{ clipPath }} className="relative overflow-hidden bg-navy-900 text-white">
        <Gear size={560} className="pointer-events-none absolute -bottom-56 -right-40 text-white/[0.04]" turns={120} />
        <div className="relative mx-auto grid w-full max-w-[1200px] gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="eyebrow flex items-center gap-3 text-gold-400">
              <RiverLine className="w-8" />
              Membership
            </p>
            <h2 id="join-title" className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              Become a member of PCCI New Marikina
            </h2>
            <p className="mt-4 max-w-md text-white/70">
              Open to Marikina enterprises of every size and to professionals who support local business. Applications are
              reviewed first — you only pay once approved.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <CTAButton to="/join" tone="gold" size="lg">Apply now</CTAButton>
              <CTAButton to="/resources" tone="outline-light" size="lg">Membership guide</CTAButton>
            </div>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {STEPS.map((s, i) => (
              <li key={s.t} className="rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-400 text-sm font-bold text-navy-900">{i + 1}</span>
                <p className="mt-4 font-bold">{s.t}</p>
                <p className="mt-1 text-sm text-white/70">{s.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </motion.div>
    </section>
  );
};
