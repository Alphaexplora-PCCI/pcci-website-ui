import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useFeaturedEventsViewModel } from '../viewModels/useHomeViewModel';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { EventCard } from '../../../shared/components/EventCard';
import { CurrentLine } from '../../../shared/components/CurrentLine';
import { EventCardSkeleton } from '../../../shared/components/Skeleton';

/**
 * ON THE CALENDAR, a cobalt band. Events are ticket stubs on a track that
 * bleeds off the right edge (swipe, drag or arrows). On desktop the
 * heading holds on the left.
 */
export const FeaturedEvents = () => {
  const { upcoming, isLoadingEvents } = useFeaturedEventsViewModel();
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    const card = el?.querySelector('[data-card]') as HTMLElement | null;
    el?.scrollBy({ left: dir * ((card?.offsetWidth ?? 340) + 20), behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden bg-cobalt text-white" aria-labelledby="featured-events-title">
      <CurrentLine shapes={['gear', 'stitch']} className="h-14 sm:h-20" color="rgba(255,255,255,0.35)" strokeWidth={2} />
      <div className="container-page grid gap-10 pt-8 pb-20 sm:pb-24 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <SectionHeading
            dark
            id="featured-events-title"
            title="Where Marikina meets."
            intro="Seminars, fellowships and general meetings. Members register at member rates (or free) when logged in."
          />
          <div className="mt-8 flex items-center gap-3">
            <Link to="/events" className="inline-flex items-center gap-2 font-semibold text-gold-400 hover:text-white">
              All events <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="ml-auto flex gap-2 lg:ml-6">
              <button type="button" onClick={() => scrollBy(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/30 hover:border-white hover:bg-white hover:text-night" aria-label="Previous events">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => scrollBy(1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/30 hover:border-white hover:bg-white hover:text-night" aria-label="Next events">
                <ArrowRight className="h-4 w-4" />
              </button>
            </span>
          </div>
        </div>
        <div className="min-w-0 lg:col-span-8">
          <div
            ref={trackRef}
            aria-label="Upcoming events"
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mr-[calc(50%-50vw)] lg:ml-0 lg:pl-0"
          >
            {isLoadingEvents
              ? Array.from({ length: 3 }, (_, i) => (
                  <div key={i} aria-hidden className="w-[86vw] shrink-0 sm:w-[400px]">
                    <EventCardSkeleton />
                  </div>
                ))
              : upcoming.map((ev) => (
                  <div key={ev.id} data-card className="w-[86vw] shrink-0 snap-start sm:w-[400px] [&_.bg-paper]:bg-cobalt">
                    <EventCard ev={ev} />
                  </div>
                ))}
            <div className="w-4 shrink-0 lg:w-[calc((100vw-1200px)/2)]" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
};
