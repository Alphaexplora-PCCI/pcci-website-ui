import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import type { SiteConfig } from '../../../shared/models/types';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Seal } from '../../../shared/components/Seal';
import { Gear } from '../../../shared/components/Gear';
import { RiverWave } from '../../../shared/components/RiverWave';
import { RiverLine } from '../../../shared/components/RiverLine';

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Navy hero: clear headline, two actions, and a real photo whose frame
 * gently morphs open as you scroll.
 */
export const HeroSection = ({ siteConfig }: { siteConfig: SiteConfig }) => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const clipPath = useTransform(scrollYProgress, [0, 0.6], ['inset(0% 0% 0% 0% round 20px)', 'inset(4% 6% 4% 6% round 28px)']);
  const imgScale = useTransform(scrollYProgress, [0, 0.6], [1.04, 1.14]);
  const textY = useTransform(scrollYProgress, [0, 0.6], [0, -30]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-navy-900 text-white" aria-labelledby="hero-title">
      <Gear size={680} className="pointer-events-none absolute -left-60 -top-48 text-white/[0.035]" turns={90} />
      <div className="container-page relative grid items-center gap-12 pb-24 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-10 lg:pb-32 lg:pt-44">
        <motion.div style={{ y: textY }} className="lg:col-span-6">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="eyebrow flex items-center gap-3 text-gold-400"
          >
            <RiverLine className="w-8" />
            Philippine Chamber of Commerce & Industry
          </motion.p>
          <motion.h1
            id="hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.08 }}
            className="mt-5 text-[38px] leading-[1.06] font-extrabold sm:text-[56px] lg:text-[58px]"
          >
            <span className="block">
              Stronger businesses<span className="-ml-[0.07em]">.</span>
            </span>
            <span className="block text-gold-400">
              A more progressive Marikina<span className="-ml-[0.07em]">.</span>
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.16 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg"
          >
            PCCI New Marikina connects the city’s entrepreneurs, executives and professionals — through programmes,
            advocacy and a network that helps every member business grow.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.24 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <CTAButton to="/join" tone="gold" size="lg">
              Become a member
            </CTAButton>
            <CTAButton to="/events" tone="outline-light" size="lg">
              View upcoming events
            </CTAButton>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 flex items-center gap-3 border-t border-white/10 pt-6 text-sm text-white/65"
          >
            <span className="rounded-full bg-white p-0.5">
              <Seal size={36} />
            </span>
            <span>
              Established {siteConfig.founded} · Local chapter of the Philippine Chamber of Commerce and Industry
            </span>
          </motion.div>
        </motion.div>

        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.2 }}
          className="relative lg:col-span-6"
        >
          <motion.div style={{ clipPath }} className="relative aspect-[4/3] overflow-hidden bg-navy-800 lg:aspect-[5/4]">
            <motion.img
              src="/images/outreach-2026.jpg"
              alt="PCCI New Marikina members with officers of the Marikina City Police Station"
              style={{ scale: imgScale }}
              className="h-full w-full object-cover object-[50%_30%]"
            />
          </motion.div>
          <figcaption className="absolute -bottom-6 left-4 right-4 rounded-xl bg-white p-4 text-ink shadow-xl sm:left-6 sm:right-auto sm:max-w-sm">
            <p className="eyebrow text-royal-600">Community outreach</p>
            <p className="mt-1 text-sm font-semibold">Supporting the Marikina City Police Station’s Community Outreach Program, June 2026</p>
          </figcaption>
        </motion.figure>
      </div>
      <RiverWave fill="#ffffff" className="-mb-px" />
    </section>
  );
};
