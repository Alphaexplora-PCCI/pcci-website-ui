import { ArrowUpRight, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router';
import type { ChamberEvent } from '../models/types';
import { PlaceholderBadge } from './PlaceholderBadge';
import { eventRateLabel as rateLabel } from '../utils/format';

const dateParts = (ev: ChamberEvent) => {
  if (!ev.date) return { m: 'TBA', d: '—', w: '' };
  const dt = new Date(`${ev.date}T00:00:00`);
  return {
    m: dt.toLocaleDateString('en-PH', { month: 'short' }),
    d: String(dt.getDate()),
    w: dt.toLocaleDateString('en-PH', { weekday: 'short' }),
  };
};

/** Event as a ticket stub: date column, perforated edge, details. Used on Home and Events. */
export const EventCard = ({ ev, className = '' }: { ev: ChamberEvent; className?: string }) => {
  const { m, d, w } = dateParts(ev);
  const lowSlots = ev.slotsRemaining !== null && ev.capacity !== null && ev.slotsRemaining / ev.capacity < 0.35;
  return (
    <Link
      to={`/events/${ev.slug}`}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[22px] bg-white text-ink shadow-[0_1px_0_rgba(10,15,46,0.06)] ring-1 ring-night/[0.07] transition-transform duration-300 hover:-translate-y-1 ${className}`}
    >
      {ev.photoUrl && (
        <div className="aspect-[16/9] overflow-hidden bg-night">
          <img
            src={ev.photoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            width={800}
            height={450}
            className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </div>
      )}
      <div className="flex flex-1">
      {/* Stub */}
      <div className="relative flex w-[84px] shrink-0 flex-col items-center justify-center bg-night py-6 text-white transition-colors duration-300 group-hover:bg-cobalt sm:w-24">
        <span className="text-[11px] font-bold tracking-[0.16em] text-gold-400 uppercase">{m}</span>
        <span className="font-display text-[40px] leading-none font-extrabold">{d}</span>
        <span className="mt-1 text-[11px] text-white/60 uppercase">{w}</span>
      </div>
      {/* Perforation */}
      <div className="relative w-0" aria-hidden>
        {!ev.photoUrl && <span className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full bg-paper" />}
        <span className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full bg-paper" />
        <span className="absolute inset-y-4 left-0 border-l-2 border-dashed border-night/15" />
      </div>
      {/* Details */}
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {ev.tags.slice(0, 2).map((t) => (
            <span key={t} className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold text-cobalt-deep">
              {t}
            </span>
          ))}
          {ev.isPlaceholder && <PlaceholderBadge className="text-slate" />}
        </div>
        <h3 className="mt-2 font-display text-xl leading-tight font-bold text-night">{ev.title}</h3>
        <p className="mt-2 flex items-start gap-1.5 text-sm text-slate">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-1">{ev.venue}</span>
        </p>
        {ev.slotsRemaining !== null && (
          <p className={`mt-1 flex items-center gap-1.5 text-sm ${lowSlots ? 'font-semibold text-maroon-700' : 'text-slate'}`}>
            <Users className="h-3.5 w-3.5 shrink-0" />
            {ev.slotsRemaining} of {ev.capacity} slots left
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <span className="text-sm font-semibold text-ink">{rateLabel(ev)}</span>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-400 text-night transition-transform duration-300 group-hover:rotate-45" aria-label={ev.status === 'upcoming' ? 'Details' : 'Recap'}>
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
      </div>
    </Link>
  );
};
