import { ArrowRight, CalendarCheck, Search, UserPlus } from 'lucide-react';
import { Link } from 'react-router';
import type { QuickAction } from '../viewModels/useHomeViewModel';
import { Reveal } from '../../../shared/components/Reveal';

const ICONS = { join: UserPlus, events: CalendarCheck, directory: Search };

/** "What would you like to do?" — three direct routes from the home page. */
export const QuickActions = ({ actions }: { actions: QuickAction[] }) => (
  <section aria-label="Quick links" className="bg-white pb-20 sm:pb-24">
    <div className="container-page grid gap-4 pt-10 md:grid-cols-3">
      {actions.map((a, i) => {
        const Icon = ICONS[a.id];
        return (
          <Reveal key={a.id} delay={i * 0.06}>
            <Link
              to={a.to}
              className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-royal-600/40 hover:shadow-[0_18px_40px_-20px_rgba(11,22,64,0.35)]"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal-50 text-royal-600 transition-colors group-hover:bg-navy-900 group-hover:text-gold-400">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-navy-900">{a.title}</h3>
              <p className="mt-1.5 flex-1 text-[15px] text-slate">{a.body}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600">
                {a.cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        );
      })}
    </div>
  </section>
);
