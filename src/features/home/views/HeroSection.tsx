import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { useHomeViewModel } from '../viewModels/useHomeViewModel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { CurrentLine } from '../../../shared/components/CurrentLine';
import { RiverCutImage } from '../../../shared/components/RiverCutImage';
import { StatCounter } from '../../../shared/components/StatCounter';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';

const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease, delay },
});

/**
 * HERO — Night River. An oversized, off-centre headline whose lines drift
 * apart like a current as you scroll, a real photo in the seal's river-cut
 * (the curve deepens on scroll), the first stretch of The Current, and the
 * chamber's numbers set as a ledger row.
 */
export const HeroSection = () => {
  const { stats, statsArePlaceholder } = useHomeViewModel();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const x2 = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const x3 = useTransform(scrollYProgress, [0, 1], [0, -30]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-night text-white" aria-labelledby="hero-title">

      <div className="container-page relative grid gap-12 pt-32 pb-10 sm:pt-40 lg:grid-cols-12 lg:gap-8 lg:pt-44">
        <div className="lg:col-span-7">
          <h1 id="hero-title" className="font-display text-[clamp(3.4rem,13vw,8rem)] leading-[0.88] font-extrabold tracking-[-0.045em]">
            <motion.span {...rise(0.05)} style={{ x: x1 }} className="block">
              Marikina
            </motion.span>
            <motion.span {...rise(0.12)} style={{ x: x2 }} className="block pl-[0.6em] text-white/90 italic">
              means
            </motion.span>
            <motion.span {...rise(0.19)} style={{ x: x3 }} className="block text-gold-400">
              business<span className="text-coral">.</span>
            </motion.span>
          </h1>
          <motion.p {...rise(0.28)} className="mt-8 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
            The Philippine Chamber of Commerce &amp; Industry – New Marikina connects the city’s makers, merchants and
            institutions — so every enterprise, from micro to large, can grow.
          </motion.p>
          <motion.div {...rise(0.36)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <CTAButton to="/join" tone="gold" size="lg">
              Become a member
            </CTAButton>
            <CTAButton to="/events" tone="outline-light" size="lg">
              See upcoming events
            </CTAButton>
          </motion.div>
        </div>

        <motion.figure {...rise(0.2)} className="relative lg:col-span-5 lg:mt-6">
          <RiverCutImage
            src="/images/outreach-2026.webp"
            alt="PCCI New Marikina members with officers of the Marikina City Police Station"
            priority
            from={0.15}
            to={0.9}
            objectPosition="50% 30%"
            width={895}
            height={790}
            className="aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/5]"
          />
          <figcaption className="absolute right-4 -bottom-5 left-4 rounded-2xl bg-paper p-4 text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] sm:right-auto sm:left-6 sm:max-w-xs">
            <p className="text-xs font-semibold text-cobalt">Community outreach, June 2026</p>
            <p className="mt-1 text-sm font-semibold">With the Marikina City Police Station’s Community Outreach Program</p>
          </figcaption>
        </motion.figure>
      </div>

      {/* The Current begins: river → gear */}
      <CurrentLine shapes={['river', 'gear']} className="relative mt-6 h-16 sm:h-24" strokeWidth={3} />

      {/* Ledger row: numbers split by thin rules, no boxes */}
      <div className="container-page relative pt-6 pb-16 sm:pb-20">
        <dl className="grid grid-cols-2 border-t border-white/15 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.id}
              className={`border-white/15 py-6 pr-4 ${i % 2 === 1 ? 'border-l pl-5 lg:pl-6' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-6' : ''}`}
            >
              <dd>
                <StatCounter
                  value={s.value}
                  suffix={s.suffix}
                  plain={s.id === 'founded'}
                  className="block font-display text-[42px] leading-none font-extrabold text-white sm:text-6xl"
                />
              </dd>
              <dt className="mt-2 text-sm text-white/65">{s.label}</dt>
            </div>
          ))}
        </dl>
        {statsArePlaceholder && (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/55">
            <PlaceholderBadge label="Sample figures" className="text-white/60" /> Live counts will come from the membership and events records.
          </p>
        )}
      </div>
    </section>
  );
};
