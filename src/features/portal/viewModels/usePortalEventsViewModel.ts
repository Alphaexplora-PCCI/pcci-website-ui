import { useMemo, useState } from 'react';
import { useSession } from '../../../shared/hooks/useSession';
import { getEventById } from '../../../shared/models/apiService';
import type { ChamberEvent, Ticket } from '../../../shared/models/types';

export interface RegistrationView {
  event: ChamberEvent | undefined;
  tickets: Ticket[];
  attended: boolean;
}

/** ViewModel for Portal › Events & tickets. */
export const usePortalEventsViewModel = () => {
  const { account } = useSession();
  const regs = useMemo<RegistrationView[]>(
    () => (account?.registrations ?? []).map((r) => ({ event: getEventById(r.eventId), tickets: r.tickets, attended: r.attended })),
    [account?.registrations],
  );
  const upcoming = regs.filter((r) => r.event?.status === 'upcoming');
  const past = regs.filter((r) => r.event?.status !== 'upcoming');
  const [ticketsFor, setTicketsFor] = useState<RegistrationView | null>(null);
  const [certificateFor, setCertificateFor] = useState<RegistrationView | null>(null);
  return { account, upcoming, past, ticketsFor, setTicketsFor, certificateFor, setCertificateFor };
};
