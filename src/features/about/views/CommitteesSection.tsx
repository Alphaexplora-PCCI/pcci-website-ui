import type { Committee } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { LedgerItem, LedgerList } from '../../../shared/components/Ledger';

/** Committees as a numbered ledger — the same typographic style as "What brings you to the chamber?". */
export const CommitteesSection = ({ committees }: { committees: Committee[] }) => (
  <section className="bg-paper py-20 sm:py-28" aria-labelledby="committees-title">
    <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <SectionHeading id="committees-title" title="How the work gets done" intro="Members serve on committees that run the chamber’s programmes." />
        </div>
      </div>
      <LedgerList className="lg:col-span-8">
        {committees.map((c, i) => (
          <LedgerItem key={c.id} index={i + 1} delay={i * 0.05} title={c.name}>
            <p>{c.description}</p>
            <p className="mt-2 text-ink">{c.focus.join(' · ')}</p>
            <p className="mt-2 text-sm">
              Chair: <span className="font-semibold text-ink">{c.chair}</span>
            </p>
          </LedgerItem>
        ))}
      </LedgerList>
    </div>
  </section>
);
