import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';
import { ArrowRight, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { useNextEventViewModel } from '../viewModels/useNextEventViewModel';

const ease = [0.22, 1, 0.36, 1] as const;

/** "2026-12-14" → { month: "DEC", day: "14" }; null when the date isn't set. */
const dayTile = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return { month: d.toLocaleDateString('en-PH', { month: 'short' }).toUpperCase(), day: String(d.getDate()) };
};

const Pulse = () => (
  <span className="relative flex h-2 w-2" aria-hidden>
    <span className="absolute inset-0 animate-ping rounded-full bg-coral opacity-60 motion-reduce:hidden" />
    <span className="relative h-2 w-2 rounded-full bg-coral" />
  </span>
);

/**
 * The next event, floating at the bottom right of every public page. The
 * arrow tucks it into a small tab (remembered for that event); the tab opens
 * it again. Hidden in the admin, the portal, sign-in and payment pages, and
 * on the event's own page.
 */
export const NextEventFloat = () => {
  const { event, visible, collapsed, setCollapsed, lifted } = useNextEventViewModel();
  const tile = event ? dayTile(event.date) : null;

  return (
    <div
      className={`pointer-events-none fixed inset-x-3 bottom-3 z-40 flex justify-end transition-[bottom] duration-500 ease-out sm:inset-x-auto sm:right-5 sm:bottom-5 ${lifted ? 'lg:bottom-[calc(17vh+3.5rem)]' : ''}`}
    >
      <AnimatePresence mode="wait" initial>
        {visible && event && !collapsed && (
          <motion.aside
            key="card"
            aria-label="Next event"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.35, ease }}
            className="pointer-events-auto relative w-full max-w-[360px] rounded-3xl bg-paper/95 p-5 text-ink shadow-[0_24px_60px_-20px_rgba(10,15,46,0.55)] ring-1 ring-night/10 backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-cobalt uppercase">
                <Pulse /> Next event
              </p>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Hide the next event"
                title="Hide"
                className="relative z-10 -mt-1 -mr-1 grid h-8 w-8 place-items-center rounded-full bg-night/5 text-night transition-colors hover:bg-night hover:text-white"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex gap-4">
              {tile && (
                <span className="flex h-[64px] w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-night text-white">
                  <span className="text-[11px] font-semibold tracking-wider text-gold-400">{tile.month}</span>
                  <span className="font-display text-2xl leading-none font-extrabold">{tile.day}</span>
                </span>
              )}
              <span className="min-w-0">
                <Link to={`/events/${event.slug}`} className="line-clamp-2 font-display text-[16px] leading-snug font-bold outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:underline">
                  {event.title}
                </Link>
                <span className="mt-1.5 flex flex-col gap-0.5 text-[13px] text-ink/70">
                  {!tile && <span className="truncate">{event.dateLabel.split(' · ')[0]}</span>}
                  {event.venue && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span className="truncate">{event.venue}</span>
                    </span>
                  )}
                </span>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-night">
                  Register <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </span>
            </div>
          </motion.aside>
        )}
        {visible && event && collapsed && (
          <motion.button
            key="tab"
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label={`Show the next event: ${event.title}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease }}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-night py-2 pr-3 pl-2 text-sm font-semibold text-white shadow-[0_16px_40px_-14px_rgba(10,15,46,0.7)] ring-1 ring-white/15 transition-colors hover:bg-cobalt"
          >
            {tile ? (
              <span className="flex h-8 min-w-8 flex-col items-center justify-center rounded-full bg-gold-400 px-1.5 leading-none text-night">
                <span className="text-[8px] font-bold tracking-wider">{tile.month}</span>
                <span className="text-[13px] font-extrabold">{tile.day}</span>
              </span>
            ) : (
              <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-400">
                <Pulse />
              </span>
            )}
            Next event
            <ChevronUp className="h-4 w-4 text-white/70" aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
