import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { createDirectoryListing, fetchAdminMembers, sendRenewalReminder, setMemberFeatured } from '../../../shared/models/adminService';
import type { AdminMemberRow } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { daysUntil } from '../../../shared/utils/format';
import { useAdminAction, useAdminData } from './adminStore';

export type MemberFilter = 'all' | 'due' | 'expired' | 'unlisted' | 'featured';
export const MEMBER_FILTERS: { id: MemberFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'due', label: 'Renewal due' },
  { id: 'expired', label: 'Expired' },
  { id: 'unlisted', label: 'Not in directory' },
  { id: 'featured', label: 'Featured' },
];

const nameOf = (r: AdminMemberRow) => r.member?.businessName ?? r.account?.businessName ?? '';

/** ViewModel for Admin › Members: directory listings joined to portal accounts. */
export const useAdminMembersViewModel = () => {
  const { data: rows, isLoading } = useAdminData<AdminMemberRow[]>(fetchAdminMembers, []);
  const { busy, run } = useAdminAction();
  const [params, setParams] = useSearchParams();
  const filter = (MEMBER_FILTERS.some((f) => f.id === params.get('filter')) ? params.get('filter') : 'all') as MemberFilter;
  const setFilter = (f: MemberFilter) => setParams(f === 'all' ? {} : { filter: f }, { replace: true });
  const [query, setQuery] = useState('');

  const isDue = (r: AdminMemberRow) => r.account?.status === 'ACTIVE' && (daysUntil(r.account.expiresOn) ?? 99) <= 30;
  const matches = useMemo(
    () => ({
      all: () => true,
      due: isDue,
      expired: (r: AdminMemberRow) => r.account?.status === 'EXPIRED',
      unlisted: (r: AdminMemberRow) => !r.member,
      featured: (r: AdminMemberRow) => !!r.member?.featured,
    }),
    [],
  );
  const counts = useMemo(
    () => Object.fromEntries(MEMBER_FILTERS.map((f) => [f.id, rows.filter(matches[f.id]).length])) as Record<MemberFilter, number>,
    [rows, matches],
  );

  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      matches[filter](r) &&
      (!q || `${nameOf(r)} ${r.member?.industry ?? ''} ${r.member?.barangay ?? ''} ${r.account?.person.email ?? ''} ${r.account?.memberId ?? ''}`.toLowerCase().includes(q)),
  );

  const toggleFeatured = (r: AdminMemberRow) =>
    r.member && run(`feat-${r.key}`, () => setMemberFeatured(r.member!.slug, !r.member!.featured), r.member.featured ? 'Removed from the home page.' : 'Featured on the home page.');
  const remind = (r: AdminMemberRow) => r.account && run(`remind-${r.key}`, () => sendRenewalReminder(r.account!.id), `Reminder sent to ${r.account.person.email}.`);
  const list = (r: AdminMemberRow) => r.account && run(`list-${r.key}`, () => createDirectoryListing(r.account!.id), `${r.account.businessName} is now in the directory.`);

  const exportCsv = () =>
    downloadCsv(
      `pcci-members-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Business', 'Member ID', 'Industry', 'Barangay', 'Member since', 'Status', 'Expires', 'Contact', 'Email'],
      visible.map((r) => [
        nameOf(r),
        r.account?.memberId ?? '',
        r.member?.industry ?? '',
        r.member?.barangay ?? '',
        r.member?.memberSince ?? r.account?.memberSince ?? '',
        r.account?.status ?? 'Listing only',
        r.account?.expiresOn ?? '',
        r.account ? `${r.account.person.firstName} ${r.account.person.lastName}` : '',
        r.account?.person.email ?? r.member?.email ?? '',
      ]),
    );

  return { isLoading, filter, setFilter, counts, query, setQuery, visible, toggleFeatured, remind, list, busy, isDue, nameOf, exportCsv };
};

export type AdminMembersViewModel = ReturnType<typeof useAdminMembersViewModel>;
