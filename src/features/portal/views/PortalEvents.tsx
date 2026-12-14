import { Link } from 'react-router';
import { Award, CalendarPlus, Check, Lock, MapPin, QrCode as QrIcon } from 'lucide-react';
import { usePortalEventsViewModel, type RegistrationView } from '../viewModels/usePortalEventsViewModel';
import { PrintSheet } from '../../../shared/components/PrintSheet';
import { TicketCard } from '../../../shared/components/TicketCard';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { formatDate } from '../../../shared/utils/format';
import { canAddToCalendar, directionsUrl, downloadIcs, googleCalendarUrl } from '../../../shared/utils/calendar';
import type { MemberEventView } from '../../../shared/models/types';
import { CertificateOfParticipation } from './CertificateOfParticipation';

const smallBtn = 'inline-flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-navy-900 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50';

/** Add to Google Calendar, or download an .ics for Apple Calendar / Outlook. */
const CalendarLinks = ({ event }: { event: NonNullable<RegistrationView['event']> }) => {
  const g = canAddToCalendar(event) ? googleCalendarUrl({ ...event, address: event.address }) : null;
  if (!g) return null;
  return (
    <span className="inline-flex items-center gap-3 text-sm">
      <CalendarPlus className="h-4 w-4 text-slate" aria-hidden />
      <a href={g} target="_blank" rel="noreferrer" className="font-semibold text-royal-600 hover:text-navy-900">Google</a>
      <button type="button" onClick={() => downloadIcs(event)} className="font-semibold text-royal-600 hover:text-navy-900">Apple / Outlook</button>
    </span>
  );
};

const Row = ({ r, today, onTickets, onCertificate }: { r: RegistrationView; today?: string; onTickets: () => void; onCertificate?: () => void }) => {
  const ev = r.event;
  const isToday = !!ev?.date && ev.date === today;
  return (
    <li className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 sm:flex-row sm:items-center ${isToday ? 'border-gold-400 ring-1 ring-gold-400' : 'border-line'}`}>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-navy-900">
          {ev?.title ?? 'Event'}
          {isToday && <span className="rounded-full bg-gold-400 px-2 py-0.5 text-xs font-bold text-night">Today</span>}
          {ev?.visibility === 'members' && <span className="inline-flex items-center gap-1 text-xs font-semibold text-royal-600"><Lock className="h-3 w-3" />Members only</span>}
          {ev?.cancelled && <span className="text-xs font-semibold text-maroon-700">Cancelled</span>}
        </p>
        <p className="text-sm text-slate">{ev?.dateLabel}{ev?.timeLabel ? ` · ${ev.timeLabel}` : ''} · {ev?.venue}</p>
        <p className="mt-1 text-sm text-slate">{r.tickets.length} ticket{r.tickets.length > 1 ? 's' : ''} · {r.tickets.map((t) => t.attendeeName).join(', ')}</p>
        {ev && ev.status === 'upcoming' && !ev.cancelled && (
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            <CalendarLinks event={ev} />
            {!ev.venue.toLowerCase().includes('to be announced') && (
              <a href={directionsUrl(ev)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-navy-900">
                <MapPin className="h-4 w-4" /> Directions
              </a>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {!ev?.cancelled && (
          <button type="button" onClick={onTickets} className={smallBtn}>
            <QrIcon className="h-4 w-4" /> E-tickets
          </button>
        )}
        {onCertificate && (
          <button type="button" onClick={onCertificate} className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-700">
            <Award className="h-4 w-4" /> Certificate
          </button>
        )}
      </div>
    </li>
  );
};

/** One members-only invitation with the member's answer. */
const Invite = ({ e, vm }: { e: MemberEventView; vm: ReturnType<typeof usePortalEventsViewModel> }) => {
  const answer = e.myRsvp?.response;
  const full = e.slotsRemaining === 0 && answer !== 'attending';
  return (
    <li className="rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link to={`/events/${e.slug}`} className="font-semibold text-navy-900 hover:text-royal-600">{e.title}</Link>
          <p className="text-sm text-slate">{e.dateLabel}{e.timeLabel ? ` · ${e.timeLabel}` : ''}</p>
          <p className="text-sm text-slate">{answer === 'attending' ? e.venue : 'Venue shown after you RSVP'}</p>
          {e.cancelled ? (
            <p className="mt-2 text-sm font-semibold text-maroon-700">Cancelled{e.cancelReason ? `: ${e.cancelReason}` : ''}</p>
          ) : (
            <p className="mt-2 text-sm">
              {answer === 'attending' ? (
                <span className="font-semibold text-green-700"><Check className="mr-1 inline h-4 w-4" />You’re attending</span>
              ) : answer === 'declined' ? (
                <span className="text-slate">You said you can’t attend</span>
              ) : (
                <span className="font-semibold text-ink">Please RSVP{e.rsvpDeadline ? ` by ${formatDate(e.rsvpDeadline, { month: 'short', day: 'numeric' })}` : ''}</span>
              )}
            </p>
          )}
        </div>
        {!e.cancelled && e.rsvpOpen ? (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              disabled={!!vm.busy || answer === 'attending' || full}
              onClick={() => void vm.respond(e, 'attending')}
              className={`inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold disabled:cursor-not-allowed ${answer === 'attending' ? 'bg-green-50 text-green-700 ring-1 ring-green-700/20' : 'bg-gold-400 text-night hover:brightness-95 disabled:opacity-50'}`}
            >
              {vm.busy === `${e.id}:attending` ? 'Saving…' : full ? 'Full' : 'Attending'}
            </button>
            <button type="button" disabled={!!vm.busy || answer === 'declined'} onClick={() => void vm.respond(e, 'declined')} className={smallBtn}>
              {vm.busy === `${e.id}:declined` ? 'Saving…' : 'Can’t attend'}
            </button>
          </div>
        ) : (
          !e.cancelled && <p className="shrink-0 text-sm text-slate">RSVPs are closed</p>
        )}
      </div>
      {vm.rsvpError?.id === e.id && <p className="mt-3 text-sm text-maroon-700" role="alert">{vm.rsvpError.message}</p>}
    </li>
  );
};

/** Portal › Events & tickets: members-only invitations, QR e-tickets, calendar, and certificates. */
export const PortalEvents = () => {
  const vm = usePortalEventsViewModel();
  const name = vm.account ? `${vm.account.person.firstName} ${vm.account.person.lastName}` : '';
  return (
    <div className="space-y-8">
      {vm.happeningToday.length > 0 && (
        <Notice tone="success">
          <strong>Today:</strong> {vm.happeningToday.map((r) => r.event?.title).join(', ')}. Have your QR e-ticket ready at the door.
        </Notice>
      )}

      <section>
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900"><Lock className="h-4 w-4 text-royal-600" />Members-only events</h2>
        <p className="mt-1 text-sm text-slate">Events for PCCI members only. They aren’t listed on the public website.</p>
        {!vm.isActiveMember ? (
          <p className="mt-4 text-sm text-slate">Members-only events appear here once your membership is active.</p>
        ) : vm.invitesLoading ? (
          <p className="mt-4 text-sm text-slate">Loading…</p>
        ) : vm.invites.length ? (
          <ul className="mt-4 space-y-3">{vm.invites.map((e) => <Invite key={e.id} e={e} vm={vm} />)}</ul>
        ) : (
          <p className="mt-4 text-sm text-slate">No members-only events right now.</p>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">Your upcoming tickets</h2>
          <Link to="/events" className="text-sm font-semibold text-royal-600">Register for an event</Link>
        </div>
        {vm.upcoming.length ? (
          <ul className="mt-4 space-y-3">{vm.upcoming.map((r, i) => <Row key={`${r.event?.id}-${i}`} r={r} today={vm.today} onTickets={() => vm.setTicketsFor(r)} />)}</ul>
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
