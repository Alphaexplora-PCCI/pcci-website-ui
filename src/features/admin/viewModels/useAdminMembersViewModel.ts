import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { createDirectoryListing, fetchAdminMembersPage, fetchAllAdminMembers, sendRenewalReminder, setMemberFeatured } from '../../../shared/models/adminService';
import type { AdminMemberRow } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { daysUntil } from '../../../shared/utils/format';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { notify, useAdminAction, useAdminList } from './adminStore';

export type MemberFilter = 'all' | 'due' | 'expired' | 'unlisted' | 'featured';
export const MEMBER_FILTERS: { id: MemberFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'due', label: 'Renewal due' },
  { id: 'expired', label: 'Expired' },
  { id: 'unlisted', label: 'Not in directory' },
  { id: 'featured', label: 'Featured' },
];

const nameOf = (r: AdminMemberRow) => r.member?.businessName ?? r.account?.businessName ?? '';

const NO_COUNTS: Record<MemberFilter, number> = { all: 0, due: 0, expired: 0, unlisted: 0, featured: 0 };

/**
 * ViewModel for Admin › Members: directory listings joined to portal accounts.
 * One batch of the open tab at a time (more as you scroll). The API applies
 * the tab and the search and sends every tab's count with the batch.
 */
export const useAdminMembersViewModel = () => {
  const { busy, run } = useAdminAction();
  const [params, setParams] = useSearchParams();
  const filter = (MEMBER_FILTERS.some((f) => f.id === params.get('filter')) ? params.get('filter') : 'all') as MemberFilter;
  const setFilter = (f: MemberFilter) => setParams(f === 'all' ? {} : { filter: f }, { replace: true });
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const roster = useAdminList<AdminMemberRow>((cursor, signal) => fetchAdminMembersPage(filter, q, cursor, signal), [filter, q]);
  const counts = ((roster.meta as { counts?: Record<MemberFilter, number> } | null)?.counts ?? NO_COUNTS);
  const visible = roster.items;
  const [exporting, setExporting] = useState(false);

  const isDue = (r: AdminMemberRow) => r.account?.status === 'ACTIVE' && (daysUntil(r.account.expiresOn) ?? 99) <= 30;

  const toggleFeatured = (r: AdminMemberRow) =>
    r.member && run(`feat-${r.key}`, () => setMemberFeatured(r.member!.id, !r.member!.featured), r.member.featured ? 'Removed from the home page.' : 'Featured on the home page.');
  const remind = (r: AdminMemberRow) => r.account && run(`remind-${r.key}`, () => sendRenewalReminder(r.account!.id), `Reminder sent to ${r.account.person.email}.`);
  const list = (r: AdminMemberRow) => r.account && run(`list-${r.key}`, () => createDirectoryListing(r.account!.id), `${r.account.businessName} is now in the directory.`);

  /** Every row of the open tab and search, fetched only when the button is pressed. */
  const exportCsv = async () => {
    setExporting(true);
    try {
      const rows = await fetchAllAdminMembers(filter, q);
      downloadCsv(
        `pcci-members-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Business', 'Member ID', 'Industry', 'Barangay', 'Member since', 'Status', 'Expires', 'Contact', 'Email'],
        rows.map((r) => [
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
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setExporting(false);
    }
  };

  return { isLoading: roster.isLoading, countsLoading: !roster.meta, more: roster, exporting, filter, setFilter, counts, query, setQuery, visible, toggleFeatured, remind, list, busy, isDue, nameOf, exportCsv };
};

export type AdminMembersViewModel = ReturnType<typeof useAdminMembersViewModel>;
