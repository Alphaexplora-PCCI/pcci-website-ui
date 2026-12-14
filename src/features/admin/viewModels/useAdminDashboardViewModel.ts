import { fetchAdminDashboard } from '../../../shared/models/adminService';
import type { AdminDashboard } from '../../../shared/models/types';
import { formatPesoStrict } from '../../../shared/utils/format';
import { useAdminData } from './adminStore';

export interface AttentionItem {
  id: string;
  label: string;
  detail: string;
  to: string;
}
export interface AttentionGroup {
  key: string;
  title: string;
  tone: 'warning' | 'danger';
  total: number;
  items: AttentionItem[];
  more: number;
  to: string;
}

const group = (key: string, title: string, tone: AttentionGroup['tone'], to: string, total: number, items: AttentionItem[]): AttentionGroup | null =>
  total ? { key, title, tone, to, total, items, more: Math.max(0, total - items.length) } : null;

const monthLabel = (ym: string) => new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-PH', { month: 'short' });

/**
 * ViewModel for the admin dashboard. One request: the API works out the
 * counts, the few names each group shows and the next events, instead of
 * the browser downloading every application, payment, member and event.
 */
export const useAdminDashboardViewModel = () => {
  const { data: d, isLoading } = useAdminData<AdminDashboard | null>((signal) => fetchAdminDashboard(signal), null);

  /* Needs attention */
  const attention = d
    ? [
        group(
          'apps',
          'Applications to review',
          'warning',
          '/admin/applications',
          d.pendingApplications,
          d.attention.applications.map((a) => ({ id: a.id, label: a.label, detail: a.detail, to: `/admin/applications/${a.id}` })),
        ),
        group(
          'renew',
          'Renewals due or lapsed',
          'danger',
          '/admin/members?filter=due',
          d.renewalsDue,
          d.attention.renewals.map((r) => ({ id: r.id, label: r.label, detail: r.expired ? 'expired' : `${r.daysLeft} days left`, to: '/admin/members?filter=due' })),
        ),
      ].filter((g): g is AttentionGroup => !!g)
    : [];

  /** The four headline figures, in reading order. `emphasis` marks the one to lead with. */
  const kpis = d
    ? [
        {
          label: 'Collected this month',
          value: formatPesoStrict(d.collectedThisMonth),
          note: d.collectedLastMonth ? `${formatPesoStrict(d.collectedLastMonth)} in ${monthLabel(d.lastMonth)}` : 'Nothing collected last month',
          extra: null,
          emphasis: true,
        },
        {
          label: 'Active members',
          value: String(d.activeAccounts),
          note: `${d.activeMembers} listed in the directory`,
          extra: d.renewalsDue ? `${d.renewalsDue} renewal${d.renewalsDue === 1 ? '' : 's'} due or lapsed` : null,
          emphasis: false,
        },
        {
          label: 'Upcoming events',
          value: String(d.upcomingEvents),
          note: `${d.ticketsSold} ticket${d.ticketsSold === 1 ? '' : 's'} sold so far`,
          extra: d.nextEvent ? `Next: ${d.nextEvent.event.dateLabel.split(' · ')[0]}` : null,
          emphasis: false,
        },
        {
          label: 'Applications to review',
          value: String(d.pendingApplications),
          note: `${d.approvedAwaitingPayment} approved, awaiting payment`,
          extra: null,
          emphasis: false,
        },
      ]
    : [];

  const todayLabel = new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' });
  const count = (k: string) => attention.find((g) => g.key === k)?.total ?? 0;
  const waiting = [
    [count('apps'), 'application', 'applications'],
    [count('renew'), 'renewal to chase', 'renewals to chase'],
  ]
    .filter(([n]) => (n as number) > 0)
    .map(([n, one, many]) => `${n} ${n === 1 ? one : many}`);
  const summary = waiting.length
    ? `On the desk today: ${waiting.length > 1 ? `${waiting.slice(0, -1).join(', ')} and ${waiting[waiting.length - 1]}` : waiting[0]}.`
    : 'Nothing is waiting for the Secretariat today.';

  return {
    isLoading: isLoading && !d,
    todayLabel,
    summary,
    attention,
    nextEvent: d?.nextEvent ?? null,
    upcoming: d?.upcoming ?? [],
    upcomingMore: d ? Math.max(0, d.upcomingEvents - d.upcoming.length) : 0,
    kpis,
  };
};
