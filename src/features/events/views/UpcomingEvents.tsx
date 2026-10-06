import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { ChamberEvent } from '../../../shared/models/types';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { Reveal } from '../../../shared/components/Reveal';
import { CTAButton } from '../../../shared/components/CTAButton';
import { formatPeso } from '../../../shared/utils/format';

const dateParts = (label: string) => {
  const [first] = label.split('·');
  const [a = '', b = ''] = first.trim().split(' ');
  return { top: a, bottom: b };
};

/** Upcoming events, one clear row each, with a Register action. */
export const UpcomingEvents = ({ events, onRegister }: { events: ChamberEvent[]; onRegister: (id: string) => void }) => (
  <section id="upcoming" className="scroll-mt-24" aria-labelledby="upcoming-title">
    <h2 id="upcoming-title" className="text-2xl font-bold text-navy-900 sm:text-3xl">
      Upcoming events
    </h2>
    <ul className="mt-6 space-y-4">
      {events.map((ev, i) => {
        const d = dateParts(ev.dateLabel);
        return (
          <Reveal key={ev.id} delay={i * 0.05}>
            <li id={ev.id} className="scroll-mt-28 overflow-hidden rounded-2xl border border-line bg-white">
              <div className="flex flex-col sm:flex-row">
                <div className="flex shrink-0 items-center justify-between gap-2 bg-navy-900 px-5 py-4 text-white sm:w-36 sm:flex-col sm:justify-center sm:py-6">
                  <span className="text-sm font-bold text-gold-400">{d.top}</span>
                  <span className="text-2xl font-extrabold leading-none">{d.bottom}</span>
                  <span className="text-xs font-medium text-white/60 sm:mt-2">{ev.dateLabel.split('·')[1]?.trim() ?? ''}</span>
                </div>
                <div className="flex flex-1 flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {ev.tags.map((t) => (
                        <span key={t} className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-slate">
                          {t}
                        </span>
                      ))}
                      {ev.isPlaceholder && <PlaceholderBadge className="text-slate" />}
                    </div>
                    <h3 className="mt-2 text-xl font-bold text-navy-900">{ev.title}</h3>
                    {ev.subtitle && <p className="mt-0.5 text-slate">{ev.subtitle}</p>}
                    <ul className="mt-3 flex flex-col gap-1 text-sm text-slate sm:flex-row sm:flex-wrap sm:gap-x-5">
                      <li className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{ev.dateLabel}</li>
                      {ev.timeLabel && <li className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{ev.timeLabel}</li>}
                      <li className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{ev.venue}</li>
                    </ul>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-5 border-t border-line pt-4 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
                    <span className="text-right">
                      <span className="block text-xs text-slate">Registration</span>
                      <span className="block text-lg font-bold text-navy-900">{formatPeso(ev.fee)}</span>
                    </span>
                    <CTAButton onClick={() => onRegister(ev.id)} tone="navy">
                      Register
                    </CTAButton>
                  </div>
                </div>
              </div>
            </li>
          </Reveal>
        );
      })}
    </ul>
  </section>
);
