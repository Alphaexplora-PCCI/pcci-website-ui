import { motion } from 'motion/react';
import type { SealPart } from '../../../shared/models/types';
import { Seal } from '../../../shared/components/Seal';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { pad2 } from '../../../shared/utils/format';

interface SealExplainerProps {
  parts: SealPart[];
  active: number;
  onActive: (i: number) => void;
}

/**
 * "Our seal" — select an element (or scroll through them) and the seal
 * eases in to show that detail.
 */
export const SealExplainer = ({ parts, active, onActive }: SealExplainerProps) => {
  const part = parts[active];
  const zoom = part?.focus.zoom ?? 1;
  const fx = part?.focus.x ?? 50;
  const fy = part?.focus.y ?? 50;

  return (
    <section className="bg-surface py-20 sm:py-24" aria-labelledby="seal-title">
      <div className="container-page">
        <SectionHeading id="seal-title" title="What our seal stands for" intro="Each element of the chamber’s seal reflects Marikina and the business community it serves." />
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-full bg-white shadow-[0_20px_50px_-25px_rgba(11,22,64,0.4)] ring-1 ring-line">
              <motion.div
                animate={{ scale: zoom, x: `${-(fx - 50) * zoom}%`, y: `${-(fy - 50) * zoom}%` }}
                transition={{ type: 'spring', stiffness: 80, damping: 20 }}
                className="h-full w-full"
              >
                <Seal size="100%" alt="PCCI New Marikina seal" />
              </motion.div>
            </div>
            <button type="button" onClick={() => onActive(-1)} className="mx-auto mt-4 block text-sm font-semibold text-royal-600 hover:text-navy-900">
              Show full seal
            </button>
          </div>
          <ol className="space-y-3 lg:col-span-7">
            {parts.map((p, i) => {
              const isActive = i === active;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onActive(i)}
                    onMouseEnter={() => onActive(i)}
                    aria-pressed={isActive}
                    className={`flex w-full gap-5 rounded-2xl border p-5 text-left transition-colors sm:p-6 ${
                      isActive ? 'border-royal-600/40 bg-white shadow-sm' : 'border-transparent hover:bg-white/70'
                    }`}
                  >
                    <span className={`pt-1 font-display text-sm font-bold ${isActive ? 'text-cobalt' : 'text-slate'}`}>{pad2(i + 1)}</span>
                    <span>
                      <span className="block font-display text-xl leading-snug font-bold text-night">
                        {p.title} <span className="font-semibold text-slate">· {p.label}</span>
                      </span>
                      <span className="mt-1.5 block text-[15px] leading-relaxed text-slate">{p.body}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};
