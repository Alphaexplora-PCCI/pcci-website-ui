import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { MapPin, X } from 'lucide-react';
import type { ChamberEvent } from '../../../shared/models/types';
import { Reveal } from '../../../shared/components/Reveal';

/** Poster wall of recent events + lightbox (UI-local state). */
export const PastEvents = ({ events }: { events: ChamberEvent[] }) => {
  const [open, setOpen] = useState<ChamberEvent | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <section id="past" className="mt-20 scroll-mt-24" aria-labelledby="past-title">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <h2 id="past-title" className="text-2xl font-bold text-navy-900 sm:text-3xl">
          Past events
        </h2>
        <p className="text-sm text-slate">Select an event to view the details.</p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((ev, i) => (
          <Reveal key={ev.id} delay={(i % 3) * 0.05}>
            <button
              type="button"
              onClick={() => setOpen(ev)}
              className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-white text-left transition-shadow hover:shadow-[0_16px_36px_-22px_rgba(11,22,64,0.45)]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-surface">
                <img src={ev.posterUrl} alt={`${ev.title} poster`} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold text-royal-600">{ev.dateLabel}</p>
                <p className="mt-1 text-lg font-bold leading-snug text-navy-900">{ev.title}</p>
                {ev.venue && (
                  <p className="mt-auto flex items-center gap-1.5 pt-3 text-sm text-slate">
                    <MapPin className="h-3.5 w-3.5" /> {ev.venue}
                  </p>
                )}
              </div>
            </button>
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal
            aria-label={open.title}
          >
            <motion.div
              initial={{ scale: 0.96, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="grid max-h-[90svh] w-full max-w-5xl gap-6 overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 lg:grid-cols-[1.1fr_1fr]"
            >
              <img src={open.posterUrl} alt="" className="w-full rounded-xl object-contain" />
              <div className="flex flex-col p-2">
                <button type="button" onClick={() => setOpen(null)} className="ml-auto grid h-10 w-10 place-items-center rounded-lg border border-line text-navy-900 hover:bg-surface" aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
                <p className="mt-2 text-sm font-semibold text-royal-600">{open.dateLabel}</p>
                <h3 className="mt-2 text-3xl font-bold leading-tight text-navy-900">{open.title}</h3>
                {open.subtitle && <p className="mt-2 text-lg text-slate">{open.subtitle}</p>}
                <dl className="mt-6 space-y-4 text-ink">
                  {open.timeLabel && (<div><dt className="text-xs font-semibold tracking-wide text-slate uppercase">Time</dt><dd>{open.timeLabel}</dd></div>)}
                  <div><dt className="text-xs font-semibold tracking-wide text-slate uppercase">Venue</dt><dd>{open.venue}{open.address ? ` — ${open.address}` : ''}</dd></div>
                  {open.speaker && (<div><dt className="text-xs font-semibold tracking-wide text-slate uppercase">Guest speaker</dt><dd>{open.speaker.name}, {open.speaker.role}</dd></div>)}
                  {open.partners?.length ? (<div><dt className="text-xs font-semibold tracking-wide text-slate uppercase">With</dt><dd>{open.partners.join(', ')}</dd></div>) : null}
                  {open.highlight && (<div><dt className="text-xs font-semibold tracking-wide text-slate uppercase">Note</dt><dd>{open.highlight}</dd></div>)}
                </dl>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
