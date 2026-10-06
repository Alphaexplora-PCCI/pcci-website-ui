import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import type { ChamberEvent } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { Reveal } from '../../../shared/components/Reveal';
import { formatPeso } from '../../../shared/utils/format';

interface EventsTeaserProps {
  upcoming: ChamberEvent[];
  highlight: ChamberEvent | null;
}

/** Next three events + the most recent highlight. */
export const EventsTeaser = ({ upcoming, highlight }: EventsTeaserProps) => (
  <section className="bg-white py-20 sm:py-28" aria-labelledby="events-title">
    <div className="container-page">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading id="events-title" eyebrow="Events" title="Upcoming events" intro="Register online — free events take a minute, paid events go straight to checkout." />
        <Link to="/events" className="link-arrow shrink-0">
          View all events <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <ul className="space-y-3 lg:col-span-7">
          {upcoming.map((ev, i) => (
            <Reveal key={ev.id} delay={i * 0.05}>
              <li className="flex flex-col gap-4 rounded-2xl border border-line p-5 transition-colors hover:border-royal-600/40 sm:flex-row sm:items-center">
                <div className="flex h-16 w-full shrink-0 flex-row items-center justify-center gap-2 rounded-xl bg-navy-900 px-3 text-white sm:w-24 sm:flex-col sm:gap-0">
                  <span className="text-sm font-bold text-gold-400">{ev.dateLabel.split('·')[0].trim().split(' ')[0]}</span>
                  <span className="text-lg font-extrabold leading-none">{ev.dateLabel.split('·')[0].trim().split(' ')[1]}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-royal-600">{formatPeso(ev.fee)}</span>
                    {ev.isPlaceholder && <PlaceholderBadge className="text-slate" />}
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-navy-900">{ev.title}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate">
                    <MapPin className="h-3.5 w-3.5" /> {ev.venue}
                  </p>
                </div>
                <Link
                  to={`/events?register=${ev.id}`}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-navy-900/20 px-4 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
                >
                  Register <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            </Reveal>
          ))}
        </ul>

        {highlight && (
          <Reveal className="lg:col-span-5" delay={0.1}>
            <Link to="/events#past" className="group block overflow-hidden rounded-2xl border border-line">
              <div className="aspect-[16/10] overflow-hidden bg-surface">
                <img
                  src={highlight.posterUrl}
                  alt={`${highlight.title} poster`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6">
                <p className="eyebrow text-royal-600">Recent · {highlight.dateLabel.split('·')[0]}</p>
                <h3 className="mt-2 text-lg font-bold text-navy-900">{highlight.title}</h3>
                {highlight.speaker && (
                  <p className="mt-1 text-sm text-slate">
                    With {highlight.speaker.name}, {highlight.speaker.role}
                  </p>
                )}
                <span className="link-arrow mt-4 text-sm">
                  See past events <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </Reveal>
        )}
      </div>
    </div>
  </section>
);
