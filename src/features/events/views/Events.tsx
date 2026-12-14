import { memo } from 'react';
import { CalendarX } from 'lucide-react';
import { useEventsViewModel } from '../viewModels/useEventsViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { EventCard } from '../../../shared/components/EventCard';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { EmptyState } from '../../../shared/components/EmptyState';
import { Notice } from '../../../shared/components/Notice';
import { Reveal } from '../../../shared/components/Reveal';
import { useSession } from '../../../shared/hooks/useSession';
import { Link } from 'react-router';
import { EventGridSkeleton } from '../../../shared/components/Skeleton';

/** Events listing page. */
export const Events = memo(() => {
  const vm = useEventsViewModel();
  const { isActiveMember, account } = useSession();
  return (
    <div className="relative w-full bg-surface">
      <PageHeader
        crumb="Events"
        title="Chamber events"
        intro="Seminars, general membership meetings, inductions and networking nights. Register and pay online, and your QR e-ticket arrives instantly."
        nextBg="var(--color-surface)"
      >
        <div className="inline-flex rounded-lg bg-white/10 p-1 ring-1 ring-white/20" role="tablist" aria-label="Events">
          {(['upcoming', 'past'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={vm.tab === t}
              onClick={() => vm.setTab(t)}
              className={`h-9 rounded-md px-4 text-sm font-semibold capitalize ${vm.tab === t ? 'bg-white text-navy-900' : 'text-white/80 hover:text-white'}`}
            >
              {t}{vm.countKnown(t) ? ` (${vm.counts[t]})` : ''}
            </button>
          ))}
        </div>
      </PageHeader>
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-4 sm:px-8">
        {vm.tab === 'upcoming' && !isActiveMember && (
          <Notice className="mb-6">
            {account ? 'Member rates apply once your membership is active.' : (
              <>Members pay member rates (or get in free). <Link to="/login?next=/events" className="font-semibold text-royal-600 underline">Log in</Link> before registering.</>
            )}
          </Notice>
        )}
        {vm.tab === 'upcoming' && vm.shown.some((e) => e.isPlaceholder) && (
          <Notice tone="sample" className="mb-6">Upcoming events shown are samples. The schedule will be published by the Secretariat.</Notice>
        )}
        {vm.isLoading ? (
          <EventGridSkeleton count={3} />
        ) : vm.shown.length === 0 ? (
          <EmptyState icon={<CalendarX className="h-6 w-6" />} title="No events to show" body="New events are announced regularly. Check back soon." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {vm.shown.map((ev, i) => (
              <Reveal key={ev.id} delay={(i % 3) * 0.05}>
                <EventCard ev={ev} />
              </Reveal>
            ))}
          </div>
        )}
        <LoadMoreSentinel list={vm.more} />
      </div>
    </div>
  );
});
Events.displayName = 'Events';
