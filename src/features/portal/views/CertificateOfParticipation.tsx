import type { ChamberEvent } from '../../../shared/models/types';
import { Seal } from '../../../shared/components/Seal';
import { getSiteConfig } from '../../../shared/models/apiService';

/** Printable Certificate of Participation for an attended event. */
export const CertificateOfParticipation = ({ name, event }: { name: string; event: Pick<ChamberEvent, 'title' | 'dateLabel' | 'venue' | 'partners'> }) => (
  <div className="mx-auto max-w-3xl border-[10px] border-double border-gold-500 bg-white p-8 text-center sm:p-12">
    <Seal size={80} className="mx-auto" />
    <p className="mt-4 text-sm font-semibold tracking-[0.2em] text-slate uppercase">{getSiteConfig().legalName}</p>
    <h2 className="mt-6 text-3xl font-extrabold text-navy-900">Certificate of Participation</h2>
    <p className="mt-6 text-slate">is awarded to</p>
    <p className="mt-2 text-3xl font-bold text-navy-900">{name}</p>
    <p className="mx-auto mt-6 max-w-xl text-slate">
      for participating in <strong className="text-ink">{event.title}</strong>
      {event.partners?.length ? ` presented with ${event.partners[0]}` : ''}, held on {event.dateLabel.split('·')[0].trim()} at {event.venue}.
    </p>
    <div className="mt-10 grid grid-cols-2 gap-8 text-sm">
      <div><div className="mx-auto h-px w-40 bg-ink/30" /><p className="mt-2 font-semibold text-ink">President</p></div>
      <div><div className="mx-auto h-px w-40 bg-ink/30" /><p className="mt-2 font-semibold text-ink">Program Chair</p></div>
    </div>
  </div>
);
