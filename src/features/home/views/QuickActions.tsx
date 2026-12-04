import { ArrowRight, CalendarCheck, RefreshCw, Search, UserPlus } from 'lucide-react';
import { Link } from 'react-router';
import { useHomeViewModel } from '../viewModels/useHomeViewModel';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

const ICONS = { join: UserPlus, events: CalendarCheck, directory: Search, renew: RefreshCw };

/**
 * START HERE — the four main tasks as a numbered ledger instead of cards.
 * Each row fills with cobalt from the left on hover; the icon sits beside
 * the title. The heading stays put on desktop while the rows scroll.
 */
export const QuickActions = () => {
  const { quickActions } = useHomeViewModel();
  return (
    <section aria-labelledby="start-title" className="relative bg-paper py-20 sm:py-28">
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading id="start-title" title="What brings you to the chamber?" />
          </div>
        </div>
        <ol className="border-b border-line lg:col-span-8">
          {quickActions.map((a, i) => {
            const Icon = ICONS[a.id];
            return (
              <li key={a.id} className="border-t border-line">
                <Reveal delay={i * 0.05}>
                  <Link to={a.to} className="group relative isolate flex items-center gap-4 overflow-hidden px-1 py-6 sm:gap-6 sm:px-4 sm:py-7">
                    {/* Cobalt fill that flows in from the left */}
                    <span
                      aria-hidden
                      className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-2xl bg-cobalt transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                    />
                    <span className="hidden w-8 font-display text-sm font-bold text-slate transition-colors group-hover:text-white/60 sm:block">
                      0{i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-3.5">
                        <Icon className="h-6 w-6 shrink-0 text-cobalt transition-colors group-hover:text-gold-400" strokeWidth={1.75} aria-hidden />
                        <span className="font-display text-[22px] leading-tight font-bold text-night transition-colors group-hover:text-white sm:text-[28px]">
                          {a.title}
                        </span>
                      </span>
                      <span className="mt-2 block text-[15px] leading-relaxed text-slate transition-colors group-hover:text-white/80 sm:pl-[2.4rem]">
                        {a.body}
                      </span>
                    </span>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-night/15 text-night transition-all duration-300 group-hover:translate-x-1 group-hover:border-transparent group-hover:bg-gold-400">
                      <ArrowRight className="h-5 w-5" />
                      <span className="sr-only">{a.cta}</span>
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
