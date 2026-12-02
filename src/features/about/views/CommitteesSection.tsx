import { Check, Handshake, Megaphone, TrendingUp, UserCheck } from 'lucide-react';
import type { Committee } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

const ICONS: Record<string, typeof Handshake> = { membership: UserCheck, 'ways-means': Handshake, msme: TrendingUp, advocacy: Megaphone };

/** Active chamber committees. */
export const CommitteesSection = ({ committees }: { committees: Committee[] }) => (
  <section className="bg-white py-20 sm:py-24" aria-labelledby="committees-title">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <SectionHeading id="committees-title" eyebrow="Committees" title="How the work gets done" intro="Members serve on committees that run the chamber’s programmes." />
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {committees.map((c, i) => {
          const Icon = ICONS[c.id] ?? Handshake;
          return (
            <Reveal key={c.id} delay={(i % 2) * 0.05}>
              <article className="flex h-full gap-5 rounded-2xl border border-line bg-white p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-royal-50 text-royal-600">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-navy-900">{c.name}</h3>
                  <p className="mt-1 text-[15px] text-slate">{c.description}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {c.focus.map((f) => (
                      <li key={f} className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1 text-sm font-medium text-ink">
                        <Check className="h-3.5 w-3.5 text-green-700" /> {f}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-slate">
                    Chair: <span className="font-semibold text-ink">{c.chair}</span>
                  </p>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);
