import { CalendarDays, CheckCircle2, MapPin } from 'lucide-react';
import type { ChamberEvent } from '../models/types';
import { eventRateLabel } from '../utils/format';
import { CTAButton } from './CTAButton';

/** "Next event" call-out: the chamber's next event, with Register and all events. */
export const NextEventBanner = ({ event: e }: { event: ChamberEvent }) => (
  <section aria-label="Next event" className="rounded-2xl border-2 border-gold-400 bg-gold-50 p-5 sm:p-7">
    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-bold tracking-[0.14em] text-night/70 uppercase">Next event</p>
        <h2 className="mt-1 font-display text-2xl leading-tight font-extrabold text-night sm:text-[28px]">{e.title}</h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-cobalt" aria-hidden />
            {e.dateLabel}
            {e.timeLabel ? ` · ${e.timeLabel}` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-cobalt" aria-hidden />
            {e.venue}
          </span>
        </p>
        {e.subtitle && <p className="mt-1 text-sm text-slate">{e.subtitle}</p>}
      </div>
      <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-700/20">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
          {e.visibility === 'members' ? 'For members' : 'Open to members & guests'} · {eventRateLabel(e)}
        </span>
        <div className="flex flex-wrap gap-2">
          <CTAButton to={`/events/${e.slug}`} tone="gold">
            Register now
          </CTAButton>
          <CTAButton to="/events" tone="outline" icon={false}>
            All events
          </CTAButton>
        </div>
      </div>
    </div>
  </section>
);
