import type { Stat } from '../../../shared/models/types';
import { StatCounter } from '../../../shared/components/StatCounter';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';

/** Quick stats counter that overlaps the bottom of the hero. */
export const StatsBar = ({ stats, isPlaceholder }: { stats: Stat[]; isPlaceholder: boolean }) => (
  <section aria-label="Chamber at a glance" className="relative z-10 bg-white">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div className="-mt-6 rounded-2xl border border-line bg-white p-6 shadow-[0_24px_60px_-34px_rgba(11,22,64,0.45)] sm:-mt-10 sm:p-8">
        <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {stats.map((s) => (
            <div key={s.id} className="lg:px-6 lg:first:pl-0">
              <dd>
                <StatCounter value={s.value} suffix={s.suffix} plain={s.id === 'founded'} className="block text-3xl font-extrabold text-navy-900 sm:text-4xl" />
              </dd>
              <dt className="mt-1 text-sm text-slate">{s.label}</dt>
            </div>
          ))}
        </dl>
        {isPlaceholder && (
          <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-slate">
            <PlaceholderBadge label="Sample figures" /> Live counts will come from the membership and events records.
          </p>
        )}
      </div>
    </div>
  </section>
);
