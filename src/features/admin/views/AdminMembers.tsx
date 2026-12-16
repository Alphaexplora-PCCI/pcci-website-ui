import { useRef } from 'react';
import { ArrowDownUp, Ban, BellRing, Columns3, Download, ExternalLink, FolderPlus, Inbox, RotateCcw, Star, StarOff } from 'lucide-react';
import { useAdminMembersViewModel, MEMBER_COLUMNS, MEMBER_FILTERS, MEMBER_SORTS, MEMBERS_PAGE_SIZE } from '../viewModels/useAdminMembersViewModel';
import type { AdminMemberRow, MembershipStatus } from '../../../shared/models/types';
import { daysUntil, formatDate, industryLabel, membershipStatusLabel } from '../../../shared/utils/format';
import { Btn, Confirm, Content, Field, Header, LinkBtn, Tooltip } from './adminUi';
import {
  Avatar,
  CardTabs,
  Cell,
  DataCard,
  DataTable,
  DropdownButton,
  EmptyRows,
  Pager,
  Row,
  RowButton,
  RowMenu,
  SearchField,
  SelectionBar,
  SkeletonRows,
  StatusPill,
  Tick,
  Toolbar,
  type Column,
  type MenuItem,
  type PillTone,
} from './dataTable';

/** What each membership status means, shown on hover. */
const STATUS_HINT: Record<MembershipStatus, string> = {
  ACTIVE: 'Active: dues are paid. The member gets member rates, members-only events and files, and can use the Member Portal.',
  EXPIRED: 'Expired: the membership ended without renewal. Member rates and members-only access are off until they renew from the Member Portal.',
  APPROVED_FOR_PAYMENT: 'Approved, awaiting payment: the application was approved and a payment link was emailed. The membership starts once the first dues are paid.',
  PENDING_REVIEW: 'Under review: the application is waiting for the Secretariat’s decision in Applications.',
  REJECTED: 'Not approved: the application was declined.',
  TERMINATED: 'Terminated: the chamber ended this membership. Member rates and members-only access are off, and the listing is hidden from the directory. It can be reinstated.',
};

const STATUS_TONE: Record<MembershipStatus, PillTone> = {
  ACTIVE: 'success',
  EXPIRED: 'danger',
  APPROVED_FOR_PAYMENT: 'info',
  PENDING_REVIEW: 'warning',
  REJECTED: 'danger',
  TERMINATED: 'neutral',
};

const longDate = (ymd: string) => formatDate(ymd, { month: 'long', day: 'numeric', year: 'numeric' });

/** The Renewal cell: its label, and what it means on hover. */
const renewal = (r: AdminMemberRow, due: boolean): { label: string; sub?: string; hint: string } => {
  const acc = r.account;
  if (!acc) return { label: 'Not set', hint: 'Directory listing only: there is no Member Portal account, so there is no renewal date to track.' };
  if (acc.status === 'TERMINATED')
    return {
      label: acc.terminatedAt ? formatDate(acc.terminatedAt.slice(0, 10)) : 'Ended',
      sub: 'Terminated',
      hint: `No renewal: the membership was terminated${acc.terminatedAt ? ` on ${longDate(acc.terminatedAt.slice(0, 10))}` : ''}. Reinstate it to bring it back.`,
    };
  if (!acc.expiresOn) return { label: 'Not set', hint: 'No end date yet: the member has not paid their first dues.' };
  const days = daysUntil(acc.expiresOn);
  if (acc.status === 'EXPIRED') return { label: formatDate(acc.expiresOn), sub: 'Ended', hint: `The membership ended on ${longDate(acc.expiresOn)}. Send a reminder so they can renew from the Member Portal.` };
  if (days !== null && days <= 30)
    return {
      label: formatDate(acc.expiresOn),
      sub: `${days} ${days === 1 ? 'day' : 'days'} left`,
      hint: `Renewal due: the membership ends on ${longDate(acc.expiresOn)}${due ? '. You can send a renewal reminder.' : '.'}`,
    };
  return { label: formatDate(acc.expiresOn), sub: 'Paid until', hint: `Paid until ${longDate(acc.expiresOn)}. It shows as renewal due 30 days before, when you can send a reminder.` };
};

/** Members, directory listings joined to portal accounts, as a clean data table. */
export const AdminMembers = () => {
  const vm = useAdminMembersViewModel();
  const top = useRef<HTMLDivElement>(null);
  const goToPage = (p: number) => {
    vm.setPage(p);
    // Bring the start of the table back into view when the page is long.
    if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const show = vm.columns.shows;
  const columns: Column[] = [
    { id: 'business', label: 'Business', sort: ['name', 'name_desc'] },
    ...(show('industry') ? [{ id: 'industry', label: 'Industry', className: 'hidden xl:table-cell' }] : []),
    ...(show('contact') ? [{ id: 'contact', label: 'Contact', className: 'hidden 2xl:table-cell' }] : []),
    ...(show('status') ? [{ id: 'status', label: 'Membership', className: 'hidden md:table-cell' }] : []),
    ...(show('renewal') ? [{ id: 'renewal', label: 'Renewal', className: 'hidden lg:table-cell', sort: ['renewal', 'renewal'] as [string, string] }] : []),
    { id: 'actions', label: 'Actions', srOnly: true, className: 'text-right' },
  ];
  const sortLabel = MEMBER_SORTS.find((s) => s.id === vm.sort)?.label;
  const total = vm.counts[vm.filter];

  /** The "⋯" menu: everything except the row's main button. */
  const menu = (r: AdminMemberRow, name: string, due: boolean): MenuItem[] => {
    const acc = r.account;
    const items: MenuItem[] = [];
    if (r.member && acc?.status !== 'TERMINATED') items.push({ label: 'View public profile', icon: <ExternalLink />, to: `/members/${r.member.slug}`, external: true, hint: 'As visitors see it in the directory.' });
    if (due && acc) items.push({ label: 'Send renewal reminder', icon: <BellRing />, onClick: () => void vm.remind(r), disabled: vm.busy === `remind-${r.key}`, hint: `Emails ${acc.person.email} a link to renew.` });
    if (r.member && acc?.status !== 'TERMINATED')
      items.push(
        r.member.featured
          ? { label: 'Remove from home page', icon: <StarOff />, onClick: () => void vm.toggleFeatured(r), hint: 'Their directory listing stays public.' }
          : { label: 'Feature on home page', icon: <Star />, onClick: () => void vm.toggleFeatured(r), hint: 'Shown in the featured members.' },
      );
    if (!r.member && acc?.status === 'ACTIVE') items.push({ label: 'Add to directory', icon: <FolderPlus />, onClick: () => void vm.list(r), disabled: vm.busy === `list-${r.key}`, hint: 'Basic details they can complete in the Member Portal.' });
    if (acc?.status === 'TERMINATED') items.push({ label: 'Reinstate membership', icon: <RotateCcw />, onClick: () => void vm.reinstate(r), disabled: vm.busy === `reinstate-${r.key}`, hint: 'Active again if their paid period hasn’t ended.' });
    if (vm.canTerminate(r)) items.push({ label: 'Terminate membership', icon: <Ban />, tone: 'danger', onClick: () => vm.askTerminate(r), hint: `Ends ${name}’s membership. You can reinstate it later.` });
    return items;
  };

  /** The one button on the row: what the Secretariat most likely wants next. */
  const mainAction = (r: AdminMemberRow, name: string, due: boolean) => {
    const acc = r.account;
    if (due && acc)
      return (
        <Tooltip text={`Email ${name} a renewal reminder at ${acc.person.email}, with a link to renew in the Member Portal.`}>
          <RowButton icon={<BellRing />} tone="primary" label={`Send ${name} a renewal reminder`} disabled={vm.busy === `remind-${r.key}`} onClick={() => void vm.remind(r)}>
            Remind
          </RowButton>
        </Tooltip>
      );
    if (acc?.status === 'TERMINATED')
      return (
        <RowButton icon={<RotateCcw />} label={`Reinstate ${name}`} disabled={vm.busy === `reinstate-${r.key}`} onClick={() => void vm.reinstate(r)}>
          Reinstate
        </RowButton>
      );
    if (!r.member && acc?.status === 'ACTIVE')
      return (
        <RowButton icon={<FolderPlus />} label={`Add ${name} to the directory`} disabled={vm.busy === `list-${r.key}`} onClick={() => void vm.list(r)}>
          List
        </RowButton>
      );
    if (r.member)
      return (
        <RowButton icon={<ExternalLink />} label={`Open ${name}’s public profile`} onClick={() => window.open(`/members/${r.member!.slug}`, '_blank', 'noopener')}>
          Profile
        </RowButton>
      );
    return null;
  };

  return (
    <>
      <Header
        title="Members"
        subtitle="Directory listings and their portal accounts. Hover over a status or date to see what it means."
        actions={
          <>
            <Btn variant="tertiary" className="rounded-lg!" startIcon={<Download className="h-4 w-4" />} onClick={() => void vm.exportCsv()} loading={vm.exporting} disabled={!total}>
              Export
            </Btn>
            <LinkBtn to="/admin/applications" className="rounded-lg!" startIcon={<Inbox className="h-4 w-4" />}>
              Applications
            </LinkBtn>
          </>
        }
      />
      <Content>
        <div ref={top} className="scroll-mt-20" />
        <DataCard>
          <CardTabs label="Member filter" items={MEMBER_FILTERS.map((f) => ({ ...f, count: vm.countsLoading ? null : vm.counts[f.id] }))} value={vm.filter} onChange={vm.setFilter} />
          <Toolbar
            left={<SearchField value={vm.query} onChange={vm.setQuery} placeholder="Search business, industry or email" />}
            right={
              <>
                <DropdownButton
                  icon={<ArrowDownUp />}
                  label="Sort by:"
                  labelClassName="max-sm:hidden"
                  value={sortLabel}
                  title="Sort by"
                  items={MEMBER_SORTS.map((s) => ({ label: s.label, hint: s.hint, checked: s.id === vm.sort, onClick: () => vm.setSort(s.id) }))}
                />
                <DropdownButton
                  icon={<Columns3 />}
                  label="Columns"
                  className="max-md:hidden"
                  title="Show columns"
                  keepOpen
                  badge={vm.columns.hiddenCount ? MEMBER_COLUMNS.length - vm.columns.hiddenCount : undefined}
                  items={MEMBER_COLUMNS.map((c) => ({ label: c.label, checked: show(c.id), onClick: () => vm.columns.toggle(c.id) }))}
                />
              </>
            }
          />
          {vm.selection.some && (
            <SelectionBar count={vm.selection.ids.length} noun={['member', 'members']} onClear={vm.selection.clear}>
              <RowButton icon={<Download />} onClick={() => void vm.exportCsv(vm.selectedRows)}>
                Export selected
              </RowButton>
              {vm.remindable.length > 0 && (
                <RowButton icon={<BellRing />} tone="primary" disabled={vm.busy === 'remind-selected'} onClick={() => void vm.remindSelected()}>
                  Remind {vm.remindable.length} due
                </RowButton>
              )}
            </SelectionBar>
          )}
          {vm.isLoading ? (
            <SkeletonRows cols={columns.length} />
          ) : vm.visible.length === 0 && !vm.pageLoading ? (
            <EmptyRows title={vm.query ? `No members match “${vm.query}”.` : 'No members here.'} />
          ) : (
            <DataTable columns={columns} sort={vm.sort} onSort={(s) => vm.setSort(s as typeof vm.sort)} busy={vm.pageLoading} select={{ all: vm.selection.all, some: vm.selection.some, onAll: vm.selection.setAll }}>
              {vm.visible.map((r) => {
                const name = vm.nameOf(r);
                const acc = r.account;
                const due = Boolean(acc && (vm.isDue(r) || acc.status === 'EXPIRED'));
                const ren = renewal(r, due);
                const picked = vm.selection.has(r.key);
                return (
                  <Row key={r.key} selected={picked}>
                    <Cell className="w-10 pr-1">
                      <Tick checked={picked} onChange={(on) => vm.selection.toggle(r.key, on)} label={`Select ${name}`} />
                    </Cell>
                    <Cell className="w-full max-w-0 min-w-[220px]">
                      <div className="flex items-center gap-3">
                        <Avatar name={name} src={r.member?.logoUrl} />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 font-medium text-adm-strong">
                            <span className="truncate">{name}</span>
                            {r.member?.featured && (
                              <Tooltip text="Shown in the featured members on the home page.">
                                <Star tabIndex={0} aria-label="Featured" className="h-3.5 w-3.5 shrink-0 cursor-help fill-[#E8A400] text-[#E8A400]" />
                              </Tooltip>
                            )}
                          </span>
                          <span className="block truncate text-[12px] text-adm-muted">
                            {acc?.memberId ?? (r.member ? `Member since ${r.member.memberSince}` : 'Not in the directory yet')}
                            <span className="md:hidden"> · {acc ? membershipStatusLabel[acc.status] : 'Listing only'}</span>
                          </span>
                        </span>
                      </div>
                    </Cell>
                    {show('industry') && (
                      <Cell className="hidden xl:table-cell">
                        {r.member ? (
                          <>
                            <span className="block max-w-[240px] truncate">{industryLabel(r.member)}</span>
                            <span className="block text-[12px] text-adm-muted">Brgy. {r.member.barangay}</span>
                          </>
                        ) : (
                          <span className="text-adm-faint">Not listed</span>
                        )}
                      </Cell>
                    )}
                    {show('contact') && (
                      <Cell className="hidden 2xl:table-cell">
                        {acc ? (
                          <>
                            <span className="block">
                              {acc.person.firstName} {acc.person.lastName}
                            </span>
                            <span className="block max-w-[240px] truncate text-[12px] text-adm-muted">{acc.person.email}</span>
                          </>
                        ) : (
                          <span className="block max-w-[240px] truncate text-adm-muted">{r.member?.email ?? '—'}</span>
                        )}
                      </Cell>
                    )}
                    {show('status') && (
                      <Cell className="hidden md:table-cell">
                        <Tooltip text={acc ? STATUS_HINT[acc.status] : 'Listing only: this business is in the public directory but has no Member Portal account, so there are no dues or renewals to track.'}>
                          <span tabIndex={0} className="cursor-help">
                            {acc ? <StatusPill tone={STATUS_TONE[acc.status]}>{membershipStatusLabel[acc.status]}</StatusPill> : <StatusPill tone="neutral">Listing only</StatusPill>}
                          </span>
                        </Tooltip>
                      </Cell>
                    )}
                    {show('renewal') && (
                      <Cell className="hidden lg:table-cell">
                        <Tooltip text={ren.hint}>
                          <span tabIndex={0} className="block cursor-help">
                            <span className={`adm-num block ${due ? 'font-medium text-adm-danger-text' : ''}`}>{ren.label}</span>
                            {ren.sub && <span className={`block text-[12px] ${due ? 'text-adm-danger-text/80' : 'text-adm-muted'}`}>{ren.sub}</span>}
                          </span>
                        </Tooltip>
                      </Cell>
                    )}
                    <Cell className="text-right" stop>
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="hidden sm:inline-flex">{mainAction(r, name, due)}</span>
                        <RowMenu label={`More actions for ${name}`} items={menu(r, name, due)} />
                      </div>
                    </Cell>
                  </Row>
                );
              })}
            </DataTable>
          )}
          {!vm.isLoading && (vm.visible.length > 0 || vm.pageLoading) && (
            <Pager page={vm.page} pageCount={vm.pageCount} total={total} pageSize={MEMBERS_PAGE_SIZE} noun={['member', 'members']} onChange={goToPage} busy={vm.pageLoading} />
          )}
        </DataCard>
      </Content>

      <Confirm
        open={Boolean(vm.toTerminate)}
        onClose={() => vm.askTerminate(null)}
        title={`Terminate ${vm.toTerminate ? vm.nameOf(vm.toTerminate) : ''}’s membership?`}
        confirmLabel="Terminate membership"
        busy={Boolean(vm.toTerminate) && vm.busy === `terminate-${vm.toTerminate?.key}`}
        onConfirm={() => void vm.terminate()}
      >
        <ul className="mb-4 list-disc space-y-1 pl-5 text-[13px] text-adm-muted">
          <li>Member rates, members-only events and files stop right away.</li>
          <li>Their listing leaves the members directory and the home page.</li>
          <li>They are emailed, and can still log in to see their receipts.</li>
          <li>You can undo this with Reinstate in the Terminated tab.</li>
        </ul>
        <Field label="Reason (optional)" hint="Included in the email to the member and in the activity log.">
          <textarea rows={3} value={vm.terminateReason} onChange={(e) => vm.setTerminateReason(e.target.value)} maxLength={500} className="adm-input resize-y" />
        </Field>
      </Confirm>
    </>
  );
};
