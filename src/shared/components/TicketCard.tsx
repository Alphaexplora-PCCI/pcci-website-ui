import { Download } from 'lucide-react';
import type { ChamberEvent, Ticket } from '../models/types';
import { QrCode } from './QrCode';
import { downloadQr } from '../utils/qr';
import { StatusBadge } from './StatusBadge';

/** QR e-ticket for contactless check-in. */
export const TicketCard = ({ ticket, event, compact = false }: { ticket: Ticket; event: ChamberEvent | undefined; compact?: boolean }) => {
  const payload = JSON.stringify({ t: ticket.code, e: ticket.eventId });
  const pending = ticket.status === 'PENDING_PAYMENT';
  return (
    <article className="flex overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex flex-1 flex-col justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-semibold tracking-wide text-royal-600 uppercase">E-ticket · {ticket.rate} rate</p>
          <p className="mt-1 font-bold text-navy-900">{event?.title ?? 'Event'}</p>
          {event && <p className="text-sm text-slate">{event.dateLabel}{event.timeLabel ? ` · ${event.timeLabel}` : ''}</p>}
          {event && <p className="text-sm text-slate">{event.venue}</p>}
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">{ticket.attendeeName}</p>
          <p className="text-xs text-slate">{ticket.attendeeEmail}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={ticket.status} />
            <span className="font-mono text-xs text-slate">{ticket.code}</span>
          </div>
        </div>
      </div>
      <div className="flex w-[140px] shrink-0 flex-col items-center justify-center gap-2 border-l border-dashed border-line bg-surface p-3 sm:w-[170px]">
        {pending ? (
          <p className="px-2 text-center text-xs text-slate">QR code is released once payment is verified.</p>
        ) : (
          <>
            <QrCode value={payload} size={compact ? 104 : 124} label={`QR code for ticket ${ticket.code}`} className="rounded-md" />
            <button type="button" onClick={() => void downloadQr(payload, `${ticket.code}.png`)} className="flex items-center gap-1 text-xs font-semibold text-royal-600 hover:text-navy-900 print:hidden">
              <Download className="h-3.5 w-3.5" /> Save QR
            </button>
          </>
        )}
      </div>
    </article>
  );
};
