import { useMemo, useState } from 'react';
import { useSession } from '../../../shared/hooks/useSession';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchMemberEvents, respondToEvent } from '../../../shared/models/apiService';
import { errorMessage } from '../../../shared/models/http';
import type { MemberEventView, PortalEventSummary, Ticket } from '../../../shared/models/types';
import { manilaToday } from '../../../shared/utils/calendar';

export interface RegistrationView {
  event: PortalEventSummary | undefined;
  tickets: Ticket[];
  attended: boolean;
}

/**
 * ViewModel for Portal › Events & tickets: members-only invitations (RSVP),
 * upcoming tickets (with add-to-calendar, directions and an "today" reminder),
 * and past events with certificates.
 */
export const usePortalEventsViewModel = () => {
  const { account, isActiveMember, refresh } = useSession();
  // Each registration arrives with its event's details, so no event list is fetched.
  const regs = useMemo<RegistrationView[]>(
    () => (account?.registrations ?? []).map((r) => ({ event: r.event, tickets: r.tickets, attended: r.attended })),
    [account?.registrations],
  );
  const upcoming = regs.filter((r) => r.event?.status === 'upcoming' && !r.event.cancelled);
  const past = regs.filter((r) => r.event?.status !== 'upcoming' || r.event.cancelled);
  const today = manilaToday();
  const happeningToday = upcoming.filter((r) => r.event?.date === today);
  const [ticketsFor, setTicketsFor] = useState<RegistrationView | null>(null);
  const [certificateFor, setCertificateFor] = useState<RegistrationView | null>(null);

  /* Members-only events (active members only). */
  const { data: loaded, isLoading: invitesLoading } = useAsyncResource<MemberEventView[]>((signal) => fetchMemberEvents(signal), [], 'Could not load members-only events.', [account?.id ?? null], {
    enabled: isActiveMember,
  });
  const [answers, setAnswers] = useState<Record<string, MemberEventView>>({});
  const invites = loaded.map((e) => answers[e.id] ?? e);
  const [busy, setBusy] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<{ id: string; message: string } | null>(null);
  const respond = async (e: MemberEventView, response: 'attending' | 'declined') => {
    setBusy(`${e.id}:${response}`);
    setRsvpError(null);
    try {
      const updated = await respondToEvent(e.id, response);
      setAnswers((a) => ({ ...a, [e.id]: updated }));
      await refresh();
    } catch (err) {
      setRsvpError({ id: e.id, message: errorMessage(err, 'We couldn’t save your answer.') });
    } finally {
      setBusy(null);
    }
  };

  return {
    account, isActiveMember, upcoming, past, happeningToday, today,
    ticketsFor, setTicketsFor, certificateFor, setCertificateFor,
    invites, invitesLoading, respond, busy, rsvpError,
  };
};
