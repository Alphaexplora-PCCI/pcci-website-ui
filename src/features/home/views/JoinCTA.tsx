import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { useHomeViewModel } from '../viewModels/useHomeViewModel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { CurrentLine } from '../../../shared/components/CurrentLine';

/**
 * JOIN, Night opens into Cobalt: a circle from the seal grows as you
 * scroll until the whole band has turned. The four application steps sit
 * on the last shape of The Current: a rising chart line.
 */
export const JoinCTA = () => {
  const { joinSteps } = useHomeViewModel();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const clipPath = useTransform(scrollYProgress, [0.1, 1], ['circle(6% at 85% 18%)', 'circle(150% at 85% 18%)']);
  const discScale = useTransform(scrollYProgress, [0, 1], [0.6, 1]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-night text-white" aria-labelledby="join-title">
      <motion.div aria-hidden className="absolute inset-0 bg-cobalt" style={{ clipPath: reduced ? 'none' : clipPath }} />
      <motion.span
        aria-hidden
        style={{ scale: discScale }}
        className="absolute top-[5%] left-[86%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-gold-400 sm:top-[18%] sm:left-[85%] sm:h-40 sm:w-40 sm:border-[10px]"
      />

      <div className="container-page relative pt-24 pb-10 sm:pt-32">
        <h2 id="join-title" className="max-w-3xl font-display text-[44px] leading-[0.95] font-extrabold sm:text-7xl">
          Grow with the chamber<span className="text-gold-400">.</span>
        </h2>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
          Open to Marikina enterprises of every size and the professionals who support them. Applications are reviewed first,
          and you only pay once approved.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <CTAButton to="/join" tone="gold" size="lg">
            Apply for membership
          </CTAButton>
          <CTAButton to="/resources" tone="outline-light" size="lg">
            Membership guide
          </CTAButton>
        </div>
      </div>

      {/* The Current ends as a rising chart */}
      <CurrentLine shapes={['stitch', 'chart']} className="relative mt-6 h-20 sm:h-28" strokeWidth={3} />

      <ol className="container-page relative grid gap-x-8 pb-24 sm:grid-cols-2 sm:pb-28 lg:grid-cols-4">
        {joinSteps.map((s, i) => (
          <li key={s.title} className="border-t border-white/20 py-6">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-400 font-display text-sm font-extrabold text-night">{i + 1}</span>
            <p className="mt-4 font-display text-xl font-bold">{s.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-white/75">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
};
