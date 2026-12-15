import { Link } from 'react-router';
import { AlertTriangle, ArrowRight, CalendarCheck, Check, IdCard, Receipt, Store } from 'lucide-react';
import type { PortalViewModel } from '../viewModels/usePortalViewModel';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { formatDate, formatPesoStrict } from '../../../shared/utils/format';

const TRACK = ['Application submitted', 'Committee review', 'Payment', 'Active member'];

const ApplicationTracker = ({ current }: { current: number }) => (
  <ol className="mt-5 grid gap-3 sm:grid-cols-4">
    {TRACK.map((t, i) => (
      <li key={t} className={`rounded-xl border p-4 ${i < current ? 'border-green-700/20 bg-green-50' : i === current ? 'border-royal-600/30 bg-royal-50' : 'border-line bg-white'}`}>
        <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i < current ? 'bg-green-700 text-white' : i === current ? 'bg-navy-900 text-white' : 'bg-surface text-slate'}`}>
          {i < current ? <Check className="h-4 w-4" /> : i + 1}
        </span>
        <p className="mt-2 text-sm font-semibold text-ink">{t}</p>
      </li>
    ))}
  </ol>
);

/** Portal overview, adapts to the account's membership status. */
export const PortalOverview = ({ vm }: { vm: PortalViewModel }) => {
  const a = vm.account!;
  return (
    <div className="space-y-6">
      {a.status === 'PENDING_REVIEW' && (
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-lg font-bold text-navy-900">Your application is under review</h2>
          <p className="mt-1 text-[15px] text-slate">Reference {a.applicationRef}. The Membership Committee is reviewing your documents. We’ll email you once a decision is made.</p>
          <ApplicationTracker current={1} />
        </section>
      )}

      {a.status === 'APPROVED_FOR_PAYMENT' && (
        <section className="rounded-2xl border border-royal-600/20 bg-white p-6">
          <h2 className="text-lg font-bold text-navy-900">Congratulations! Your application was approved.</h2>
          <p className="mt-1 text-[15px] text-slate">Pay your annual dues to activate your membership, publish your directory profile and unlock your digital member ID.</p>
          <ApplicationTracker current={2} />
          <div className="mt-5"><CTAButton to="/portal/membership" tone="gold">Pay membership dues</CTAButton></div>
        </section>
      )}

      {a.status === 'TERMINATED' && (
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold text-navy-900">Your membership has ended</h2>
            <StatusBadge status={a.status} />
          </div>
          <p className="mt-1 text-[15px] text-slate">
            The chamber has terminated the membership of {a.businessName}. Member rates, members-only events and files, and your directory listing are no longer available. You can
            still see your receipts under Payments. If you think this is a mistake, please contact the Secretariat at pccimarikinaorg@gmail.com.
          </p>
        </section>
      )}

      {(a.status === 'ACTIVE' || a.status === 'EXPIRED') && (
        <section className="rounded-2xl border border-line bg-white p-6">
          {vm.renewalDue && (
            <Notice tone={a.status === 'EXPIRED' ? 'warning' : 'sample'} className="mb-5">
              <span className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-4 w-4" />
                  {a.status === 'EXPIRED' ? `Your membership expired on ${formatDate(a.expiresOn)}.` : `Your membership expires in ${vm.daysLeft} days (${formatDate(a.expiresOn)}).`}
                </span>
                <Link to="/portal/membership" className="font-semibold text-royal-600 underline">Renew now</Link>
              </span>
            </Notice>
          )}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
            <div><p className="text-xs text-slate">Status</p><div className="mt-1"><StatusBadge status={a.status} /></div></div>
            <div><p className="text-xs text-slate">Member ID</p><p className="mt-1 font-semibold text-ink">{a.memberId}</p></div>
            <div><p className="text-xs text-slate">Tier</p><p className="mt-1 font-semibold text-ink">{vm.tier?.name}</p></div>
            <div><p className="text-xs text-slate">Valid until</p><p className="mt-1 font-semibold text-ink">{formatDate(a.expiresOn)}</p></div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { to: '/portal/membership', icon: IdCard, t: 'Certificate & e-ID', b: 'Download your membership documents' },
          { to: '/portal/profile', icon: Store, t: 'Business profile', b: 'Update your directory listing' },
          { to: '/portal/events', icon: CalendarCheck, t: 'My tickets', b: 'QR e-tickets and certificates' },
          { to: '/portal/payments', icon: Receipt, t: 'Payments', b: 'History and receipts' },
        ].map((q) => (
          <Link key={q.to} to={q.to} className="group rounded-2xl border border-line bg-white p-5 transition-colors hover:border-royal-600/40">
            <q.icon className="h-6 w-6 text-royal-600" />
            <p className="mt-3 font-semibold text-navy-900">{q.t}</p>
            <p className="text-sm text-slate">{q.b}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy-900">Upcoming events</h2>
            <Link to="/events" className="text-sm font-semibold text-royal-600">Browse events</Link>
          </div>
          {vm.upcomingTickets.length ? (
            <ul className="mt-4 divide-y divide-line">
              {vm.upcomingTickets.map((r) => (
                <li key={r.eventId} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{r.event?.title}</span>
                    <span className="block text-sm text-slate">{r.event?.dateLabel} · {r.tickets.length} ticket{r.tickets.length > 1 ? 's' : ''}</span>
                  </span>
                  <Link to="/portal/events" className="shrink-0 text-sm font-semibold text-royal-600">View QR</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate">You haven’t registered for any upcoming events.</p>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy-900">Recent payments</h2>
            <Link to="/portal/payments" className="inline-flex items-center gap-1 text-sm font-semibold text-royal-600">All <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {vm.recentPayments.length ? (
            <ul className="mt-4 divide-y divide-line">
              {vm.recentPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{p.description}</span>
                    <span className="block text-sm text-slate">{formatDate(p.date)} · {formatPesoStrict(p.total)}</span>
                  </span>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate">No payments yet.</p>
          )}
        </section>
      </div>
    </div>
  );
};
