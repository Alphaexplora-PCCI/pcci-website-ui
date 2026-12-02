import { ArrowRight, CalendarDays, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router';
import type { ChamberEvent } from '../models/types';
import { PlaceholderBadge } from './PlaceholderBadge';
import { eventRateLabel as rateLabel } from '../utils/format';

const monthDay = (ev: ChamberEvent) => {
  if (!ev.date) return { m: '—', d: '' };
  const dt = new Date(`${ev.date}T00:00:00`);
  return { m: dt.toLocaleDateString('en-PH', { month: 'short' }), d: String(dt.getDate()) };
};

/** Event summary card — used on Home (carousel) and Events. */
export const EventCard = ({ ev, className = '' }: { ev: ChamberEvent; className?: string }) => {
  const { m, d } = monthDay(ev);
  const lowSlots = ev.slotsRemaining !== null && ev.capacity !== null && ev.slotsRemaining / ev.capacity < 0.35;
  return (
    <Link
      to={`/events/${ev.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-0.5 hover:border-royal-600/30 hover:shadow-[0_18px_40px_-24px_rgba(11,22,64,0.45)] ${className}`}
    >
      <div className="flex items-start gap-4 p-5">
        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-navy-900 text-white">
          <span className="text-xs font-bold tracking-wide text-gold-400 uppercase">{m}</span>
          <span className="text-2xl font-extrabold leading-none">{d}</span>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {ev.tags.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-slate">
                {t}
              </span>
            ))}
            {ev.isPlaceholder && <PlaceholderBadge className="text-slate" />}
          </div>
          <h3 className="mt-1.5 text-lg font-bold leading-snug text-navy-900">{ev.title}</h3>
        </div>
      </div>
      <ul className="space-y-1.5 px-5 pb-5 text-sm text-slate">
        <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0" />{ev.dateLabel}{ev.timeLabel ? ` · ${ev.timeLabel}` : ''}</li>
        <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" />{ev.venue}</li>
        {ev.slotsRemaining !== null && (
          <li className={`flex items-center gap-2 ${lowSlots ? 'font-semibold text-maroon-700' : ''}`}>
            <Users className="h-4 w-4 shrink-0" />
            {ev.slotsRemaining} of {ev.capacity} slots left
          </li>
        )}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line px-5 py-4">
        <span className="text-sm font-semibold text-ink">{rateLabel(ev)}</span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-royal-600">
          {ev.status === 'upcoming' ? 'Details' : 'Recap'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
};
