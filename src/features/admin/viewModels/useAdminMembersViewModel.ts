import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  createDirectoryListing,
  fetchAdminMembersPage,
  fetchAllAdminMembers,
  reinstateMembership,
  sendRenewalReminder,
  setMemberFeatured,
  terminateMembership,
  type AdminMembersPage,
  type MemberSort,
} from '../../../shared/models/adminService';
import type { AdminMemberRow } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { daysUntil, industryLabel, membershipStatusLabel } from '../../../shared/utils/format';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { notify, useAdminAction, useAdminData } from './adminStore';
import { useColumnChoice, useRowSelection } from './useTableControls';

export type MemberFilter = 'all' | 'due' | 'expired' | 'unlisted' | 'featured' | 'terminated';
export const MEMBER_FILTERS: { id: MemberFilter; label: string; hint: string }[] = [
  { id: 'all', label: 'All', hint: 'Every directory listing, and every active or expired member account.' },
  { id: 'due', label: 'Renewal due', hint: 'Active members whose membership ends within the next 30 days.' },
  { id: 'expired', label: 'Expired', hint: 'Members whose membership ended without renewal.' },
  { id: 'unlisted', label: 'Not in directory', hint: 'Members with a portal account but no public directory listing yet.' },
  { id: 'featured', label: 'Featured', hint: 'Members shown on the home page.' },
  { id: 'terminated', label: 'Terminated', hint: 'Memberships the chamber ended. They can be reinstated from here.' },
];

export const MEMBER_SORTS: { id: MemberSort; label: string; hint: string }[] = [
  { id: 'name', label: 'Name A–Z', hint: 'Business name, alphabetical' },
  { id: 'name_desc', label: 'Name Z–A', hint: 'Business name, reverse' },
  { id: 'newest', label: 'Newest', hint: 'Most recently joined first' },
  { id: 'renewal', label: 'Renewal date', hint: 'Soonest to end first' },
];

/** Columns that can be hidden from the Columns menu. */
export const MEMBER_COLUMNS = [
  { id: 'industry', label: 'Industry' },
  { id: 'status', label: 'Membership' },
  { id: 'renewal', label: 'Renewal' },
  { id: 'contact', label: 'Contact' },
] as const;
export type MemberColumn = (typeof MEMBER_COLUMNS)[number]['id'];

/** Rows per page. */
export const MEMBERS_PAGE_SIZE = 10;

const nameOf = (r: AdminMemberRow) => r.member?.businessName ?? r.account?.businessName ?? '';

const NO_PAGE: AdminMembersPage & { key: string } = { key: '', rows: [], page: 1, pageCount: 1, counts: { all: 0, due: 0, expired: 0, unlisted: 0, featured: 0, terminated: 0 } };

/**
 * ViewModel for Admin › Members: directory listings joined to portal accounts.
 * Numbered pages of 10 for the open tab and search; the page is kept in the
 * URL (?page=2), so Back and reload return to it. The API applies the tab and
 * the search and sends every tab's count with the page.
 */
export const useAdminMembersViewModel = () => {
  const { busy, run } = useAdminAction();
  const [params, setParams] = useSearchParams();
  const filter = (MEMBER_FILTERS.some((f) => f.id === params.get('filter')) ? params.get('filter') : 'all') as MemberFilter;
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);
  const sort = (MEMBER_SORTS.some((o) => o.id === params.get('sort')) ? params.get('sort') : 'name') as MemberSort;
  /** Tab, order and page in the URL; the defaults leave it clean. */
  const go = (f: MemberFilter, p: number, so: MemberSort = sort) =>
    setParams({ ...(f === 'all' ? {} : { filter: f }), ...(so === 'name' ? {} : { sort: so }), ...(p > 1 ? { page: String(p) } : {}) }, { replace: true });
  const setFilter = (f: MemberFilter) => go(f, 1);
  const setPage = (p: number) => go(filter, p);
  /** A new order starts again from page 1. */
  const setSort = (so: MemberSort) => go(filter, 1, so);
  const [query, setQueryState] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  /** A new search starts again from page 1. */
  const setQuery = (v: string) => {
    setQueryState(v);
    if (page > 1) go(filter, 1);
  };
  const key = `${filter}|${q}|${page}|${sort}`;
  const roster = useAdminData((signal) => fetchAdminMembersPage(filter, q, page, signal, sort).then((r) => ({ ...r, key })), NO_PAGE, [filter, q, page, sort]);
  const data = roster.data;
  const counts = data.counts;
  const visible = data.rows;
  /** The page on screen is still the previous one while the next loads. */
  const pageLoading = data.key !== key;

  // After a change empties the last page (e.g. unfeaturing its only member), step back to the new last page.
  useEffect(() => {
    if (!pageLoading && data.rows.length === 0 && page > 1 && data.pageCount < page) go(filter, data.pageCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageLoading, data, page]);
  const [exporting, setExporting] = useState(false);
  const columns = useColumnChoice<MemberColumn>('members', MEMBER_COLUMNS.map((c) => c.id));
  const selection = useRowSelection(key, visible.map((r) => r.key));
  const selectedRows = visible.filter((r) => selection.has(r.key));

  const isDue = (r: AdminMemberRow) => r.account?.status === 'ACTIVE' && (daysUntil(r.account.expiresOn) ?? 99) <= 30;

  const toggleFeatured = (r: AdminMemberRow) =>
    r.member && run(`feat-${r.key}`, () => setMemberFeatured(r.member!.id, !r.member!.featured), r.member.featured ? 'Removed from the home page.' : 'Featured on the home page.');
  const remind = (r: AdminMemberRow) => r.account && run(`remind-${r.key}`, () => sendRenewalReminder(r.account!.id), `Reminder sent to ${r.account.person.email}.`);
  const list = (r: AdminMemberRow) => r.account && run(`list-${r.key}`, () => createDirectoryListing(r.account!.id), `${r.account.businessName} is now in the directory.`);

  /** Only active or expired memberships can be terminated. */
  const canTerminate = (r: AdminMemberRow) => r.account?.status === 'ACTIVE' || r.account?.status === 'EXPIRED';
  /** Terminate asks for confirmation (and an optional reason) first. */
  const [toTerminate, setToTerminate] = useState<AdminMemberRow | null>(null);
  const [terminateReason, setTerminateReason] = useState('');
  const askTerminate = (r: AdminMemberRow | null) => {
    setToTerminate(r);
    setTerminateReason('');
  };
  const terminate = async () => {
    const r = toTerminate;
    if (!r?.account) return;
    const ok = await run(`terminate-${r.key}`, () => terminateMembership(r.account!.id, terminateReason), `${nameOf(r)}'s membership was terminated.`);
    if (ok) askTerminate(null);
  };
  const reinstate = (r: AdminMemberRow) =>
    r.account &&
    run(`reinstate-${r.key}`, async () => {
      const status = await reinstateMembership(r.account!.id);
      if (status === 'EXPIRED') notify(`${nameOf(r)} is reinstated but their paid period is over, so it shows as expired until they renew.`);
    }, `${nameOf(r)}'s membership was reinstated.`);

  /** Ticked rows that can get a renewal reminder (renewal due or expired). */
  const remindable = selectedRows.filter((r) => r.account && (isDue(r) || r.account.status === 'EXPIRED'));
  const remindSelected = () =>
    run('remind-selected', async () => {
      for (const r of remindable) await sendRenewalReminder(r.account!.id);
      selection.clear();
    }, `Renewal reminders sent to ${remindable.length} ${remindable.length === 1 ? 'member' : 'members'}.`);

  /** Every row of the open tab and search (or only the ticked rows), fetched only when the button is pressed. */
  const exportCsv = async (only?: AdminMemberRow[]) => {
    setExporting(true);
    try {
      const rows = only ?? (await fetchAllAdminMembers(filter, q));
      downloadCsv(
        `pcci-members-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Business', 'Member ID', 'Industry', 'Barangay', 'Member since', 'Status', 'Expires', 'Contact', 'Email'],
        rows.map((r) => [
          nameOf(r),
          r.account?.memberId ?? '',
          r.member ? industryLabel(r.member) : '',
          r.member?.barangay ?? '',
          r.member?.memberSince ?? r.account?.memberSince ?? '',
          r.account ? membershipStatusLabel[r.account.status] : 'Listing only',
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

  return {
    isLoading: roster.isLoading && !data.key,
    countsLoading: !data.key,
    page,
    pageCount: data.pageCount,
    setPage,
    pageLoading,
    exporting,
    filter,
    setFilter,
    sort,
    setSort,
    columns,
    selection,
    selectedRows,
    remindable,
    remindSelected,
    counts,
    query,
    setQuery,
    visible,
    toggleFeatured,
    remind,
    list,
    canTerminate,
    toTerminate,
    askTerminate,
    terminateReason,
    setTerminateReason,
    terminate,
    reinstate,
    busy,
    isDue,
    nameOf,
    exportCsv,
  };
};

export type AdminMembersViewModel = ReturnType<typeof useAdminMembersViewModel>;
