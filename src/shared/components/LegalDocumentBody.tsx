import { Fragment, type ReactNode } from 'react';
import type { LegalBlock, LegalDocument } from '../models/content/legal';

/** Text in [square brackets] is a decision the chamber still has to make: shown highlighted until replaced. */
const withChoices = (text: string): ReactNode =>
  text.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith('[') && part.endsWith(']') ? (
      <mark key={i} className="rounded bg-gold-100 px-1 text-ink" title="To be confirmed by the chamber">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );

const Block = ({ b }: { b: LegalBlock }) => {
  if (b.kind === 'p') return <p>{withChoices(b.text)}</p>;
  if (b.kind === 'list')
    return (
      <ul className="list-disc space-y-1.5 pl-5 marker:text-slate">
        {b.items.map((it, i) =>
          typeof it === 'string' ? (
            <li key={i}>{withChoices(it)}</li>
          ) : (
            <li key={i}>
              <span className="font-semibold text-night">{it[0]}</span> {withChoices(it[1])}
            </li>
          ),
        )}
      </ul>
    );
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        <thead className="bg-surface">
          <tr>
            {b.head.map((h) => (
              <th key={h} scope="col" className="px-4 py-2.5 font-semibold text-night">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((row, i) => (
            <tr key={i} className="border-t border-line align-top">
              {row.map((cell, j) => (
                <td key={j} className={`px-4 py-3 ${j === 0 ? 'font-medium text-night' : ''}`}>
                  {withChoices(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/** A privacy policy or terms document: numbered sections with paragraphs, lists and tables. */
export const LegalDocumentBody = ({ doc, headingLevel = 'h2' }: { doc: LegalDocument; headingLevel?: 'h2' | 'h3' }) => {
  const H = headingLevel;
  return (
    <div className="space-y-10 text-[15px] leading-relaxed text-ink">
      {doc.sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28 space-y-4">
          <H id={`${s.id}-title`} className="font-display text-xl font-bold text-night sm:text-2xl">
            {s.title}
          </H>
          {s.blocks.map((b, i) => (
            <Block key={i} b={b} />
          ))}
        </section>
      ))}
    </div>
  );
};
