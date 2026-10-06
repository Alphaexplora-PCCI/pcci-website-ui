import { memo, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { useEventsViewModel } from '../viewModels/useEventsViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { UpcomingEvents } from './UpcomingEvents';
import { PastEvents } from './PastEvents';
import { RegistrationDrawer } from './RegistrationDrawer';

/** Events page container. Handles ?register=<id> deep links + #hash scroll. */
export const Events = memo(() => {
  const vm = useEventsViewModel();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const registerId = params.get('register');
  const { openRegistration, events } = vm;

  useEffect(() => {
    if (registerId && events.some((e) => e.id === registerId)) {
      openRegistration(registerId);
      setParams({}, { replace: true });
    }
  }, [registerId, events, openRegistration, setParams]);

  useEffect(() => {
    if (!hash || !events.length) return;
    const t = window.setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 500);
    return () => window.clearTimeout(t);
  }, [hash, events.length]);

  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Events"
        eyebrow="Events & registration"
        title="Chamber events"
        intro="Seminars, general membership meetings and networking events. Register online in a few steps."
        nextBg="var(--color-surface)"
      >
        <div className="flex flex-wrap gap-3">
          <a href="#upcoming" className="inline-flex h-10 items-center rounded-lg bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">
            Upcoming ({vm.upcoming.length})
          </a>
          <a href="#past" className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-white/80 ring-1 ring-white/20 hover:bg-white/10">
            Past events ({vm.past.length})
          </a>
        </div>
      </PageHeader>
      <div className="container-page pb-24 pt-4">
        <UpcomingEvents events={vm.upcoming} onRegister={vm.openRegistration} />
        <PastEvents events={vm.past} />
      </div>
      <RegistrationDrawer vm={vm} />
    </div>
  );
});
Events.displayName = 'Events';
