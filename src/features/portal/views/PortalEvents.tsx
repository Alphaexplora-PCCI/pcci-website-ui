import { Link } from 'react-router';
import { Award, QrCode as QrIcon } from 'lucide-react';
import { usePortalEventsViewModel, type RegistrationView } from '../viewModels/usePortalEventsViewModel';
import { PrintSheet } from '../../../shared/components/PrintSheet';
import { TicketCard } from '../../../shared/components/TicketCard';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { CertificateOfParticipation } from './CertificateOfParticipation';

const Row = ({ r, onTickets, onCertificate }: { r: RegistrationView; onTickets: () => void; onCertificate?: () => void }) => (
  <li className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center">
    <div className="min-w-0 flex-1">
      <p className="font-semibold text-navy-900">{r.event?.title ?? 'Event'}</p>
      <p className="text-sm text-slate">{r.event?.dateLabel} · {r.event?.venue}</p>
      <p className="mt-1 text-sm text-slate">{r.tickets.length} ticket{r.tickets.length > 1 ? 's' : ''} · {r.tickets.map((t) => t.attendeeName).join(', ')}</p>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={onTickets} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-navy-900 hover:bg-surface">
        <QrIcon className="h-4 w-4" /> E-tickets
      </button>
      {onCertificate && (
        <button type="button" onClick={onCertificate} className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-700">
          <Award className="h-4 w-4" /> Certificate
        </button>
      )}
    </div>
  </li>
);

/** Portal › Events & tickets: QR e-tickets and certificates of participation. */
export const PortalEvents = () => {
  const vm = usePortalEventsViewModel();
  const name = vm.account ? `${vm.account.person.firstName} ${vm.account.person.lastName}` : '';
  return (
    <div className="space-y-8">
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">Upcoming</h2>
          <Link to="/events" className="text-sm font-semibold text-royal-600">Register for an event</Link>
        </div>
        {vm.upcoming.length ? (
          <ul className="mt-4 space-y-3">{vm.upcoming.map((r, i) => <Row key={`${r.event?.id}-${i}`} r={r} onTickets={() => vm.setTicketsFor(r)} />)}</ul>
        ) : (
          <div className="mt-4"><EmptyState title="No upcoming registrations" body="Registered events and their QR e-tickets will appear here." action={<CTAButton to="/events" tone="navy">Browse events</CTAButton>} /></div>
        )}
      </section>
      <section>
        <h2 className="text-lg font-bold text-navy-900">Past events</h2>
        {vm.past.length ? (
          <ul className="mt-4 space-y-3">
            {vm.past.map((r, i) => (
              <Row key={`${r.event?.id}-${i}`} r={r} onTickets={() => vm.setTicketsFor(r)} onCertificate={r.attended ? () => vm.setCertificateFor(r) : undefined} />
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate">Certificates of Participation for events you attended will be available here.</p>
        )}
      </section>

      <PrintSheet open={Boolean(vm.ticketsFor)} onClose={() => vm.setTicketsFor(null)} title="E-tickets">
        <div className="space-y-4">{vm.ticketsFor?.tickets.map((t) => <TicketCard key={t.id} ticket={t} event={vm.ticketsFor?.event} />)}</div>
      </PrintSheet>
      <PrintSheet open={Boolean(vm.certificateFor)} onClose={() => vm.setCertificateFor(null)} title="Certificate of Participation">
        {vm.certificateFor?.event && <CertificateOfParticipation name={name} event={vm.certificateFor.event} />}
      </PrintSheet>
    </div>
  );
};
