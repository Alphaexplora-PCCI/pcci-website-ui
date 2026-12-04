import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useHomeViewModel } from '../viewModels/useHomeViewModel';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { CurrentLine } from '../../../shared/components/CurrentLine';
import { Reveal } from '../../../shared/components/Reveal';

/**
 * SINCE 2013 — a giant outlined year drifts behind the copy; the three
 * things the chamber does are a numbered list joined by The Current
 * (gear → stitch).
 */
export const AboutSnapshot = () => {
  const { siteConfig, aboutPoints } = useHomeViewModel();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yearX = useTransform(scrollYProgress, [0, 1], ['-6%', '10%']);

  return (
    <section ref={ref} className="relative overflow-hidden bg-paper py-20 sm:py-28" aria-labelledby="about-snapshot-title">
      <motion.p
        aria-hidden
        style={{ x: yearX }}
        className="numeral-outline pointer-events-none absolute -top-4 left-0 text-[clamp(8rem,30vw,24rem)] leading-none text-night/[0.09] select-none"
      >
        {siteConfig.founded}
      </motion.p>

      <div className="container-page relative grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5 lg:pt-24">
          <SectionHeading id="about-snapshot-title" title="The organised voice of Marikina business." />
        </Reveal>
        <div className="lg:col-span-7 lg:pt-24">
          <Reveal>
            <p className="text-lg leading-relaxed text-ink sm:text-xl">
              From the Shoe Capital’s workshops to its growing service firms, PCCI New Marikina brings the city’s enterprises
              together — and speaks up for them.
            </p>
          </Reveal>
          <CurrentLine shapes={['gear', 'stitch']} color="var(--color-cobalt)" className="mt-8 h-10" strokeWidth={2} />
          <ol className="mt-2">
            {aboutPoints.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.06}>
                <li className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-line py-5">
                  <span className="font-display text-3xl leading-none font-extrabold text-cobalt">0{i + 1}</span>
                  <span>
                    <span className="block font-display text-xl font-bold text-night">{p.title}</span>
                    <span className="mt-1 block text-[15px] text-slate">{p.body}</span>
                  </span>
                </li>
              </Reveal>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <Link to="/about" className="link-arrow">
              Mission, vision & history <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/about#leadership" className="link-arrow">
              Board & committees <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
