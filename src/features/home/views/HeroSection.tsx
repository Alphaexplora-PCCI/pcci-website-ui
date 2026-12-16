import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { HERO_SLIDE_SECONDS, useHeroViewModel } from '../viewModels/useHomeViewModel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { CurrentLine } from '../../../shared/components/CurrentLine';
import { StatCounter } from '../../../shared/components/StatCounter';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';

const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease, delay },
});

/**
 * HERO: a warm welcome over the chamber's own photos. Full-bleed pictures of
 * members together crossfade slowly behind a soft night gradient; the
 * greeting and the two main actions sit on top, and the chamber's figures
 * follow as a ledger row. (The next event floats on every page: NextEventFloat.)
 */
export const HeroSection = () => {
  const { slides, stats, statsArePlaceholder } = useHeroViewModel();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // How many times each photo has come on screen: a new count restarts its slow zoom,
  // while the photo fading out keeps its last frame (no jump).
  const [starts, setStarts] = useState<number[]>(() => slides.map(() => 0));
  const go = (i: number) => {
    setActive(i);
    setStarts((n) => n.map((v, k) => (k === i ? v + 1 : v)));
  };

  // Next photo after a few seconds; a click on a bar starts the count again. Reduced motion: no auto-advance.
  useEffect(() => {
    if (reduce || paused || slides.length < 2) return;
    const t = window.setTimeout(() => go((active + 1) % slides.length), HERO_SLIDE_SECONDS * 1000);
    return () => window.clearTimeout(t);
  }, [active, reduce, paused, slides.length]);

  const current = slides[active]!;

  return (
    // Desktop and tablet: exactly one screen tall (photo, greeting, buttons and figures all in view on opening). Phones: the photo, then the rest as you scroll.
    <section className="relative isolate flex flex-col overflow-hidden bg-night text-white lg:h-svh lg:min-h-[600px]" aria-labelledby="hero-title">
      {/* Photos */}
      {/* Phones: the photo fills the top and fades into night under the words. Desktop: it fills the whole hero. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[58svh] min-h-[380px] overflow-hidden lg:inset-0 lg:h-auto">
        {slides.map((s, i) => (
          <div key={s.src} className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${i === active ? 'opacity-100' : 'opacity-0'}`} aria-hidden={i !== active}>
            <img
              key={starts[i]}
              src={s.src}
              alt={i === active ? s.alt : ''}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
              decoding="async"
              style={{ objectPosition: s.focus, animation: `hero-drift ${HERO_SLIDE_SECONDS + 2}s linear forwards` }}
              className="hero-drift h-full w-full object-cover"
            />
          </div>
        ))}
        {/* Soft night wash: darker where the words are, the people still in view on the right. */}
        <div className="absolute inset-0 bg-gradient-to-b from-night/55 via-night/10 to-night lg:bg-gradient-to-r lg:from-night/90 lg:via-night/45 lg:to-transparent" />
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-night/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 hidden h-[45%] bg-gradient-to-t from-night via-night/70 to-transparent lg:block" />
      </div>

      <div className="container-page relative grid gap-10 pt-[40svh] pb-12 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:content-center lg:gap-8 lg:pt-[max(6.5rem,13vh)] lg:pb-2">
        <div className="min-w-0 lg:col-span-10 xl:col-span-8">
          <motion.p
            {...rise(0.05)}
            className="inline-flex items-center gap-2.5 rounded-full bg-white/10 py-1.5 pr-4 pl-1.5 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur-md"
          >
            <img src="/images/seal.webp" alt="" width={28} height={28} className="h-7 w-7 rounded-full bg-white" />
            Welcome to PCCI New Marikina
          </motion.p>
          <motion.h1
            {...rise(0.12)}
            id="hero-title"
            className="mt-6 font-display lg:mt-[clamp(1rem,2.5vh,1.5rem)] text-[clamp(2.6rem,min(5.4vw,8vh),5.5rem)] leading-[0.95] font-extrabold tracking-[-0.035em] text-balance"
          >
            Where Marikina businesses <span className="text-gold-400">grow together</span>
            <span className="text-coral">.</span>
          </motion.h1>
          <motion.p {...rise(0.2)} className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg lg:mt-[clamp(0.9rem,2.5vh,1.5rem)]">
            The Philippine Chamber of Commerce &amp; Industry – New Marikina brings the city’s makers, merchants and institutions together, so every enterprise, from micro to
            large, has a community behind it.
          </motion.p>
          <motion.div {...rise(0.28)} className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-[clamp(1.1rem,3vh,2rem)]">
            <CTAButton to="/join" tone="gold" size="lg">
              Become a member
            </CTAButton>
            <CTAButton to="/events" tone="outline-light" size="lg" className="backdrop-blur-sm">
              See upcoming events
            </CTAButton>
          </motion.div>

          {/* Which photo is showing, and a bar per photo to jump to it. */}
          {slides.length > 1 && (
            <motion.div {...rise(0.36)} className="mt-10 flex items-center gap-4 lg:mt-[clamp(0.75rem,3vh,2.5rem)]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              <div role="group" aria-label="Photos" className="flex gap-1.5">
                {slides.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show photo ${i + 1}: ${s.caption}`}
                    aria-current={i === active}
                    className="group relative h-6 w-10 sm:w-12"
                  >
                    <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/25 group-hover:bg-white/40">
                      {i === active && (
                        <span
                          key={`${active}-${paused}`}
                          className="hero-fill block h-full origin-left rounded-full bg-gold-400"
                          style={{ animation: paused ? 'none' : `hero-fill ${HERO_SLIDE_SECONDS}s linear forwards`, transform: paused ? 'scaleX(1)' : undefined }}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <p className="min-w-0 truncate text-[13px] text-white/70" aria-live="polite">
                {current.caption}
              </p>
            </motion.div>
          )}
        </div>

      </div>

      {/* The Current begins: river → gear */}
      <CurrentLine shapes={['river', 'gear']} className="relative h-16 shrink-0 sm:h-20 lg:h-[clamp(2.5rem,7vh,4.5rem)]" strokeWidth={3} />

      {/* Ledger row: numbers split by thin rules, no boxes */}
      <div className="container-page relative shrink-0 pt-4 pb-16 sm:pb-20 lg:pt-1 lg:pb-[clamp(1rem,3vh,2rem)]">
        <dl className="grid grid-cols-2 border-t border-white/15 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.id}
              className={`border-white/15 py-6 pr-4 lg:py-[clamp(0.75rem,2.2vh,1.5rem)] ${i % 2 === 1 ? 'border-l pl-5 lg:pl-6' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-6' : ''}`}
            >
              <dd>
                <StatCounter
                  value={s.value}
                  suffix={s.suffix}
                  plain={s.id === 'founded'}
                  className="block font-display text-[42px] leading-none font-extrabold text-white sm:text-6xl lg:text-[clamp(2.25rem,min(4vw,6.5vh),3.75rem)]"
                />
              </dd>
              <dt className="mt-2 text-sm text-white/65">{s.label}</dt>
            </div>
          ))}
        </dl>
        {statsArePlaceholder && (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/55 lg:mt-1">
            <PlaceholderBadge label="Sample figures" className="text-white/60" /> Live counts will come from the membership and events records.
          </p>
        )}
      </div>
    </section>
  );
};
