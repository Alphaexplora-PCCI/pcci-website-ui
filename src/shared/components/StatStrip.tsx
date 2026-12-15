import { Skel } from './Skeleton';

/** Headline numbers on a rule, the register's figures. A null value is still loading. */
export const StatStrip = ({ stats }: { stats: { label: string; value: number | null }[] }) => (
  <dl className={`grid grid-cols-2 border-t border-night/15 ${stats.length === 4 ? 'lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
    {stats.map((s, i) => (
      <div key={s.label} className={`flex flex-col py-5 ${i % 2 ? 'border-l border-night/15 pl-5' : 'pr-5'} ${i > 0 ? 'sm:border-l sm:border-night/15 sm:pl-6' : ''} ${i > 1 ? 'border-t border-night/15 sm:border-t-0' : ''}`}>
        <dt className="order-2 mt-1 text-[11px] font-bold tracking-[0.14em] text-slate uppercase">{s.label}</dt>
        <dd className="order-1 font-display text-4xl leading-none font-extrabold text-night tabular-nums sm:text-5xl">
          {s.value === null ? <Skel className="inline-block h-9 w-16" /> : s.value}
        </dd>
      </div>
    ))}
  </dl>
);
