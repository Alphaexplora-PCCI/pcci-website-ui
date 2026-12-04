import { memo } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, CalendarDays, Clock, ExternalLink, MapPin, Mic, Users } from 'lucide-react';
import { useEventDetailViewModel } from '../viewModels/useEventDetailViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { Loader } from '../../../shared/components/Loader';
import { formatPeso } from '../../../shared/utils/format';
import { RegistrationDrawer } from './RegistrationDrawer';

/** Event detail page: info, speakers, agenda, slots and pricing, with registration. */
export const EventDetail = memo(() => {
  const { slug = '' } = useParams();
  const vm = useEventDetailViewModel(slug);

  if (vm.isLoading) return <Loader />;
  if (!vm.event)
    return (
      <div className="bg-surface px-5 pb-24 pt-36">
        <EmptyState title="Event not found" body="It may have been moved or removed." action={<CTAButton to="/events">Back to events</CTAButton>} />
      </div>
    );

  const ev = vm.event;
  const pct = ev.capacity && ev.slotsRemaining !== null ? Math.round(((ev.capacity - ev.slotsRemaining) / ev.capacity) * 100) : null;
  const mapHref = ev.address || ev.venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.address ?? ev.venue)}` : undefined;

  const RegisterCard = (
    <div className="rounded-2xl border border-line bg-white p-6">
      <p className="text-sm font-semibold text-ink">Registration</p>
      <dl className="mt-4 space-y-2 text-sm">
        <div className={`flex justify-between rounded-lg px-3 py-2 ${vm.rate === 'Member' ? 'bg-green-50 ring-1 ring-green-700/15' : ''}`}>
          <dt className="text-slate">Member rate</dt>
          <dd className="font-bold text-navy-900">{formatPeso(ev.memberRate)}</dd>
        </div>
        <div className={`flex justify-between rounded-lg px-3 py-2 ${vm.rate === 'Guest' ? 'bg-royal-50 ring-1 ring-royal-600/15' : ''}`}>
          <dt className="text-slate">Non-member / guest</dt>
          <dd className="font-bold text-navy-900">{formatPeso(ev.guestRate)}</dd>
        </div>
      </dl>
      {pct !== null && (
        <div className="mt-5">
          <div className="flex justify-between text-sm">
            <span className="flex items-center gap-1.5 text-slate"><Users className="h-4 w-4" />Slots</span>
            <span className="font-semibold text-ink">{ev.slotsRemaining} of {ev.capacity} left</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-gold-400" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}
      <div className="mt-6">
        {vm.isPast ? (
          <p className="rounded-lg bg-surface px-4 py-3 text-center text-sm font-semibold text-slate">This event has ended.</p>
        ) : vm.isSoldOut ? (
          <p className="rounded-lg bg-surface px-4 py-3 text-center text-sm font-semibold text-slate">Fully booked</p>
        ) : (
          <CTAButton tone="gold" size="lg" fullWidth onClick={vm.openRegistration}>
            Register{ev.allowGroup ? ' / Group registration' : ''}
          </CTAButton>
        )}
      </div>
      {!vm.isPast &&
        (vm.isActiveMember ? (
          <p className="mt-3 text-center text-xs text-green-700">Member rate applied for {vm.account?.businessName}.</p>
        ) : (
          <p className="mt-3 text-center text-xs text-slate">
            Member? <Link to={`/login?next=/events/${ev.slug}`} className="font-semibold text-royal-600 underline">Log in</Link> to get the member rate.
          </p>
        ))}
    </div>
  );

  return (
    <div className="w-full bg-surface pb-28 lg:pb-24">
      <PageHeader crumb={ev.title} parents={[{ label: 'Events', path: '/events' }]} title={ev.title} intro={ev.subtitle} nextBg="var(--color-surface)">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
          <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-gold-400" />{ev.dateLabel}</li>
          {ev.timeLabel && <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-gold-400" />{ev.timeLabel}</li>}
          <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gold-400" />{ev.venue}</li>
        </ul>
      </PageHeader>

      <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-5 pt-4 sm:px-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" /> All events
          </Link>
          {ev.isPlaceholder && <Notice tone="sample">Sample event — date, venue, speakers and rates will be confirmed by the Secretariat.</Notice>}

          {ev.photoUrl && ev.photoUrl !== ev.posterUrl && (
            <figure className="overflow-hidden rounded-2xl bg-night">
              <img src={ev.photoUrl} alt="" width={1600} height={900} decoding="async" className="aspect-[16/9] w-full object-cover" />
              {ev.isPlaceholder && <figcaption className="bg-white px-4 py-2 text-xs text-slate">Sample photo from a past chamber event.</figcaption>}
            </figure>
          )}

          <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-navy-900">About this event</h2>
            <p className="mt-3 leading-relaxed text-slate">{ev.description}</p>
            {ev.partners && ev.partners.length > 0 && (
              <p className="mt-4 text-sm text-slate">In partnership with <span className="font-semibold text-ink">{ev.partners.join(', ')}</span></p>
            )}
          </section>

          {ev.speakers.length > 0 && (
            <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold text-navy-900">Speakers</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {ev.speakers.map((s) => (
                  <li key={s.name} className="flex items-center gap-4 rounded-xl bg-surface p-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy-900 text-gold-400"><Mic className="h-5 w-5" /></span>
                    <span>
                      <span className="block font-semibold text-navy-900">{s.name}</span>
                      <span className="block text-sm text-slate">{s.role}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {ev.agenda.length > 0 && (
            <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold text-navy-900">Agenda</h2>
              <ol className="mt-4 divide-y divide-line">
                {ev.agenda.map((a) => (
                  <li key={a.time + a.item} className="flex gap-6 py-3">
                    <span className="w-20 shrink-0 text-sm font-bold text-royal-600">{a.time}</span>
                    <span className="text-[15px] text-ink">{a.item}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-navy-900">Venue</h2>
            <p className="mt-2 font-semibold text-ink">{ev.venue}</p>
            {ev.address && <p className="text-slate">{ev.address}</p>}
            {mapHref && !ev.venue.includes('to be announced') && (
              <a href={mapHref} target="_blank" rel="noreferrer" className="link-arrow mt-3 text-sm">
                Open in Google Maps <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </section>

          {ev.posterUrl && (
            <figure className="overflow-hidden rounded-2xl border border-line bg-white p-3">
              <img src={ev.posterUrl} alt={`${ev.title} poster`} className="mx-auto max-h-[720px] w-auto rounded-lg" />
            </figure>
          )}
        </div>
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-24">{RegisterCard}</div>
        </aside>
        <div className="lg:hidden">{RegisterCard}</div>
      </div>

      {/* Mobile sticky register bar */}
      {vm.canRegister && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-5 py-3 pb-safe backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-xs text-slate">{vm.rate} rate</span>
              <span className="block text-lg font-extrabold text-navy-900">{formatPeso(vm.unitPrice)}</span>
            </span>
            <CTAButton tone="gold" onClick={vm.openRegistration}>Register</CTAButton>
          </div>
        </div>
      )}

      <RegistrationDrawer vm={vm} />
    </div>
  );
});
EventDetail.displayName = 'EventDetail';
