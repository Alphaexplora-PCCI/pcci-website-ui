import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { ChamberEvent } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { EventCard } from '../../../shared/components/EventCard';

/** Featured upcoming events — a swipeable carousel with arrow controls. */
export const FeaturedEvents = ({ events, isLoading }: { events: ChamberEvent[]; isLoading: boolean }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector('[data-card]') as HTMLElement | null;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 20), behavior: 'smooth' });
  };

  return (
    <section className="bg-surface py-20 sm:py-24" aria-labelledby="featured-events-title">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="featured-events-title" eyebrow="Upcoming events" title="What’s coming up" intro="Members get member rates — or free admission — when logged in." />
          <div className="flex shrink-0 items-center gap-3">
            <Link to="/events" className="link-arrow mr-2">
              All events <ArrowRight className="h-4 w-4" />
            </Link>
            <button type="button" onClick={() => scrollBy(-1)} className="hidden h-10 w-10 place-items-center rounded-lg border border-line bg-white text-navy-900 hover:border-navy-900 sm:grid" aria-label="Previous events">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => scrollBy(1)} className="hidden h-10 w-10 place-items-center rounded-lg border border-line bg-white text-navy-900 hover:border-navy-900 sm:grid" aria-label="Next events">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <div
        ref={trackRef}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 sm:scroll-px-8 sm:px-8 xl:scroll-px-[calc((100vw-1200px)/2+2rem)] xl:px-[calc((100vw-1200px)/2+2rem)]"
        aria-label="Upcoming events"
      >
        {isLoading
          ? Array.from({ length: 3 }, (_, i) => <div key={i} className="h-72 w-[85vw] shrink-0 animate-pulse rounded-2xl bg-white sm:w-[360px]" />)
          : events.map((ev) => (
              <div key={ev.id} data-card className="w-[85vw] shrink-0 snap-start sm:w-[360px]">
                <EventCard ev={ev} />
              </div>
            ))}
      </div>
    </section>
  );
};
