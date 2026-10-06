import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Check } from 'lucide-react';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Gear } from '../../../shared/components/Gear';
import { RiverLine } from '../../../shared/components/RiverLine';

const BENEFITS = [
  'Invitations to general membership meetings and leadership nights',
  'Seminars and clinics with government and industry partners',
  'A listing in the members directory',
  'A voice in the chamber’s advocacy for local business',
];

const STEPS = ['First and last name', 'Contact number', 'Email address'];

/** Membership band: its frame widens from an inset card to full width as it scrolls in. */
export const JoinCTA = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ['inset(0% 5% 0% 5% round 28px)', 'inset(0% 0% 0% 0% round 0px)']);

  return (
    <section ref={ref} className="bg-white py-16 sm:py-20" aria-labelledby="join-title">
      <motion.div style={{ clipPath }} className="relative overflow-hidden bg-navy-900 text-white">
        <Gear size={560} className="pointer-events-none absolute -bottom-56 -right-40 text-white/[0.04]" turns={120} />
        <div className="container-page relative grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 text-gold-400">
              <RiverLine className="w-8" />
              Membership
            </p>
            <h2 id="join-title" className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              Become a member of PCCI New Marikina
            </h2>
            <p className="mt-4 max-w-xl text-white/70">Open to business owners, executives and professionals in Marikina City.</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {BENEFITS.map((b) => (
                <li key={b} className="flex gap-3 text-[15px] text-white/85">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-400 text-navy-900">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white p-7 text-ink shadow-2xl">
              <p className="text-sm font-semibold text-royal-600">Takes about two minutes</p>
              <p className="mt-1 text-xl font-bold text-navy-900">All we need to start:</p>
              <ul className="mt-5 space-y-3">
                {STEPS.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 text-[15px]">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-royal-50 text-xs font-bold text-royal-600">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-slate">Then settle annual dues online through GCash, Maya, card or online banking.</p>
              <div className="mt-6">
                <CTAButton to="/join" tone="gold" size="lg" fullWidth>
                  Start registration
                </CTAButton>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
