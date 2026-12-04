import { useMemo, useState } from 'react';
import { approveApplication, fetchApplications, rejectApplication } from '../../../shared/models/adminService';
import { getMembershipTiers, getRequiredDocuments } from '../../../shared/models/apiService';
import type { MembershipApplication, MembershipStatus } from '../../../shared/models/types';
import { useAdminAction, useAdminData } from './adminStore';

export type ApplicationFilter = 'PENDING_REVIEW' | 'APPROVED_FOR_PAYMENT' | 'ACTIVE' | 'REJECTED' | 'all';

export const APPLICATION_FILTERS: { id: ApplicationFilter; label: string }[] = [
  { id: 'PENDING_REVIEW', label: 'To review' },
  { id: 'APPROVED_FOR_PAYMENT', label: 'Awaiting payment' },
  { id: 'ACTIVE', label: 'Paid & active' },
  { id: 'REJECTED', label: 'Not approved' },
  { id: 'all', label: 'All' },
];

/** ViewModel for Admin › Applications: vetting queue, document check, approve / decline. */
export const useAdminApplicationsViewModel = () => {
  const { data: apps, isLoading } = useAdminData<MembershipApplication[]>(fetchApplications, []);
  const { busy, run } = useAdminAction();
  const [filter, setFilter] = useState<ApplicationFilter>('PENDING_REVIEW');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [declining, setDeclining] = useState(false);
  const [paymentLink, setPaymentLink] = useState<string | null>(null);

  const tiers = getMembershipTiers();
  const docs = getRequiredDocuments();

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: apps.length };
    apps.forEach((a) => (c[a.status] = (c[a.status] ?? 0) + 1));
    return c;
  }, [apps]);

  const q = query.trim().toLowerCase();
  const visible = apps.filter(
    (a) =>
      (filter === 'all' || a.status === filter) &&
      (!q || `${a.businessName} ${a.applicant.firstName} ${a.applicant.lastName} ${a.reference} ${a.applicant.email}`.toLowerCase().includes(q)),
  );

  const selected = apps.find((a) => a.id === selectedId) ?? null;
  const open = (id: string) => {
    setSelectedId(id);
    setNote('');
    setDeclining(false);
    setPaymentLink(null);
  };
  const close = () => setSelectedId(null);

  const approve = async () => {
    if (!selected) return;
    let link: string | null = null;
    const ok = await run('approve', async () => {
      link = (await approveApplication(selected.id, note)).paymentLink;
    }, `${selected.businessName} approved. Payment link sent.`);
    if (ok) setPaymentLink(link);
  };

  const decline = async () => {
    if (!selected) return;
    const ok = await run('decline', () => rejectApplication(selected.id, note), `${selected.businessName} was notified.`);
    if (ok) setDeclining(false);
  };

  const tierOf = (a: MembershipApplication) => tiers.find((t) => t.id === a.tierId);
  const docLabel = (id: string) => docs.find((d) => d.id === id)?.label ?? id;
  const statusOf = (a: MembershipApplication): MembershipStatus => a.status;

  return {
    isLoading, visible, counts, filter, setFilter, query, setQuery,
    selected, open, close, note, setNote, declining, setDeclining, approve, decline, busy, paymentLink,
    tierOf, docLabel, statusOf, docs,
  };
};

export type AdminApplicationsViewModel = ReturnType<typeof useAdminApplicationsViewModel>;
