import { ShieldCheck } from 'lucide-react';
import type { RequiredDocument } from '../../../shared/models/types';
import { MEMBER_BENEFITS } from '../../../shared/models/content/benefits';

const HOW = [
  { t: 'Apply online', b: 'Choose a tier and upload your documents.' },
  { t: 'Committee review', b: 'The Membership Committee verifies your business.' },
  { t: 'Pay your dues', b: 'Approved applicants receive a secure payment link.' },
  { t: 'Membership activated', b: 'Your directory profile and digital member ID go live.' },
];

/** A titled, numbered list on thin rules, no cards, no icon tiles. */
const RuledList = ({ title, items, note }: { title: string; items: { t: string; b: string }[]; note?: React.ReactNode }) => (
  <section>
    <h2 className="font-display text-2xl font-extrabold text-night">{title}</h2>
    <ol className="mt-4 border-b border-night/15">
      {items.map((it, i) => (
        <li key={it.t} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-night/15 py-3.5">
          <span className="pt-0.5 font-display text-sm font-bold text-cobalt">{String(i + 1).padStart(2, '0')}</span>
          <span>
            <span className="block font-semibold text-night">{it.t}</span>
            <span className="block text-sm text-slate">{it.b}</span>
          </span>
        </li>
      ))}
    </ol>
    {note}
  </section>
);

/** Left column of the Join page: requirements, process and benefits. */
export const JoinIntro = ({ documents }: { documents: RequiredDocument[] }) => (
  <div className="space-y-10">
    <RuledList
      title="What you’ll need"
      items={documents.map((d) => ({ t: d.label, b: d.hint }))}
      note={<p className="mt-3 text-xs text-slate">PDF, JPG or PNG, up to 5 MB each.</p>}
    />
    <RuledList
      title="How it works"
      items={HOW}
      note={
        <p className="mt-3 flex items-start gap-2 text-sm text-slate">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-700" /> Your documents are used only to evaluate your application, per RA 10173.
        </p>
      }
    />
    <RuledList title="Core services & member benefits" items={MEMBER_BENEFITS.map((b) => ({ t: b.title, b: b.body }))} />
  </div>
);
