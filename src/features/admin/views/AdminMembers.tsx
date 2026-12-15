import { useRef } from 'react';
import { useAdminMembersViewModel, MEMBER_FILTERS, MEMBERS_PAGE_SIZE } from '../viewModels/useAdminMembersViewModel';
import type { AdminMemberRow, MembershipStatus } from '../../../shared/models/types';
import { daysUntil, formatDate, industryLabel } from '../../../shared/utils/format';
import { Btn, Confirm, Content, EmptyState, Field, Header, Pagination, Searchbar, Table, Tabs, Td, TextAction, TextLink, Tooltip, Tr, TableSkeleton } from './adminUi';
import { StatusBadge } from './adminStatus';

const HEAD = ['Business', { label: 'Industry', className: 'hidden xl:table-cell' }, { label: 'Membership', className: 'hidden md:table-cell' }, { label: 'Renewal', className: 'hidden lg:table-cell' }, { label: 'Actions', srOnly: true }];

/** What each membership status means, shown on hover. */
const STATUS_HINT: Record<MembershipStatus, string> = {
  ACTIVE: 'Active: dues are paid. The member gets member rates, members-only events and files, and can use the Member Portal.',
  EXPIRED: 'Expired: the membership ended without renewal. Member rates and members-only access are off until they renew from the Member Portal.',
  APPROVED_FOR_PAYMENT: 'Approved, awaiting payment: the application was approved and a payment link was emailed. The membership starts once the first dues are paid.',
  PENDING_REVIEW: 'Under review: the application is waiting for the Secretariat’s decision in Applications.',
  REJECTED: 'Not approved: the application was declined.',
  TERMINATED: 'Terminated: the chamber ended this membership. Member rates and members-only access are off, and the listing is hidden from the directory. It can be reinstated.',
};

const longDate = (ymd: string) => formatDate(ymd, { month: 'long', day: 'numeric', year: 'numeric' });

/** The Renewal cell: its label, and what it means on hover. */
const renewal = (r: AdminMemberRow, due: boolean): { label: string; hint: string } => {
  const acc = r.account;
  if (!acc) return { label: 'Not set', hint: 'Directory listing only: there is no Member Portal account, so there is no renewal date to track.' };
  if (acc.status === 'TERMINATED')
    return {
      label: acc.terminatedAt ? `Terminated ${formatDate(acc.terminatedAt.slice(0, 10))}` : 'Terminated',
      hint: `No renewal: the membership was terminated${acc.terminatedAt ? ` on ${longDate(acc.terminatedAt.slice(0, 10))}` : ''}. Reinstate it to bring it back.`,
    };
  if (!acc.expiresOn) return { label: 'Not set', hint: 'No end date yet: the member has not paid their first dues.' };
  const days = daysUntil(acc.expiresOn);
  if (acc.status === 'EXPIRED')
    return { label: `Expired ${formatDate(acc.expiresOn)}`, hint: `The membership ended on ${longDate(acc.expiresOn)}. Send a reminder so they can renew from the Member Portal.` };
  if (days !== null && days <= 30)
    return {
      label: `${formatDate(acc.expiresOn, { month: 'short', day: 'numeric' })} · ${days} days left`,
      hint: `Renewal due: the membership ends on ${longDate(acc.expiresOn)}${due ? '. You can send a renewal reminder.' : '.'}`,
    };
  return { label: formatDate(acc.expiresOn), hint: `Paid until ${longDate(acc.expiresOn)}. It shows as renewal due 30 days before, when you can send a reminder.` };
};

/** Members, directory listings joined to portal accounts. */
export const AdminMembers = () => {
  const vm = useAdminMembersViewModel();
  const top = useRef<HTMLDivElement>(null);
  const goToPage = (p: number) => {
    vm.setPage(p);
    // Bring the start of the table back into view when the page is long.
    if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <>
      <Header
        title="Members"
        subtitle="Directory listings and their portal accounts. Feature members on the home page, send renewal reminders and list newly active members. Hover over a label or button to see what it means."
        actions={
          <Btn variant="tertiary" onClick={() => void vm.exportCsv()} loading={vm.exporting} disabled={!vm.counts[vm.filter]}>
            Export CSV
          </Btn>
        }
      />
      <Content className="space-y-4">
        <div ref={top} className="scroll-mt-20" />
        <Tabs label="Member filter" items={MEMBER_FILTERS.map((f) => ({ ...f, count: vm.countsLoading ? null : vm.counts[f.id] }))} value={vm.filter} onChange={vm.setFilter} />
        <Searchbar value={vm.query} onChange={vm.setQuery} placeholder="Search business, industry or email…" />
        {vm.isLoading ? (
          <TableSkeleton head={HEAD} label="Loading members" />
        ) : vm.visible.length === 0 && !vm.pageLoading ? (
          <EmptyState title="No members here." />
        ) : (
          <>
            <div aria-busy={vm.pageLoading} className={`transition-opacity ${vm.pageLoading ? 'opacity-60' : ''}`}>
              <Table head={HEAD}>
                {vm.visible.map((r) => {
                  const name = vm.nameOf(r);
                  const acc = r.account;
                  const due = Boolean(acc && (vm.isDue(r) || acc.status === 'EXPIRED'));
                  const ren = renewal(r, due);
                  return (
                    <Tr key={r.key}>
                      <Td className="w-full max-w-0">
                        <div className="flex items-center">
                          <span className="min-w-0">
                            <span className="flex items-baseline gap-1.5 font-medium text-adm-strong">
                              <span className="truncate">{name}</span>
                              {r.member?.featured && (
                                <Tooltip text="Shown in the featured members on the home page.">
                                  <span tabIndex={0} className="shrink-0 cursor-help text-[12px] font-normal text-adm-muted">
                                    · featured
                                  </span>
                                </Tooltip>
                              )}
                            </span>
                            <span className="block truncate text-[13px] text-adm-muted">
                              {acc?.memberId ?? (r.member ? `Member since ${r.member.memberSince}` : 'Not in the directory yet')}
                            </span>
                          </span>
                        </div>
                      </Td>
                      <Td className="hidden whitespace-nowrap xl:table-cell">
                        {r.member ? (
                          <>
                            <span className="block">{industryLabel(r.member)}</span>
                            <span className="block text-[13px] text-adm-muted">Brgy. {r.member.barangay}</span>
                          </>
                        ) : (
                          'Not listed'
                        )}
                      </Td>
                      <Td className="hidden md:table-cell">
                        <Tooltip
                          text={
                            acc
                              ? STATUS_HINT[acc.status]
                              : 'Listing only: this business is in the public directory but has no Member Portal account, so there are no dues or renewals to track.'
                          }
                        >
                          <span tabIndex={0} className="cursor-help">
                            {acc ? <StatusBadge status={acc.status} /> : <span className="text-[13px] text-adm-muted">Listing only</span>}
                          </span>
                        </Tooltip>
                      </Td>
                      <Td className={`hidden whitespace-nowrap lg:table-cell ${due ? 'text-adm-danger-text' : ''}`}>
                        <Tooltip text={ren.hint}>
                          <span tabIndex={0} className="cursor-help">
                            {ren.label}
                          </span>
                        </Tooltip>
                      </Td>
                      <Td className="text-right">
                        <div className="flex items-center justify-end gap-4">
                          {due && acc && (
                            <Tooltip text={`Email ${name} a renewal reminder at ${acc.person.email}, with a link to renew in the Member Portal.`}>
                              <TextAction label={`Send ${name} a renewal reminder`} disabled={vm.busy === `remind-${r.key}`} onClick={() => void vm.remind(r)}>
                                Send reminder
                              </TextAction>
                            </Tooltip>
                          )}
                          {!r.member && acc?.status === 'ACTIVE' && (
                            <Tooltip text="Create a public directory listing for this member, with basic details they can complete in their Member Portal.">
                              <TextAction disabled={vm.busy === `list-${r.key}`} onClick={() => void vm.list(r)}>
                                Add to directory
                              </TextAction>
                            </Tooltip>
                          )}
                          {acc?.status === 'TERMINATED' && (
                            <Tooltip text={`Bring back ${name}’s membership. It is active again if their paid period hasn’t ended, otherwise expired until they renew. The listing returns to the directory.`}>
                              <TextAction label={`Reinstate ${name}`} tone="link" disabled={vm.busy === `reinstate-${r.key}`} onClick={() => void vm.reinstate(r)}>
                                Reinstate
                              </TextAction>
                            </Tooltip>
                          )}
                          {r.member && acc?.status !== 'TERMINATED' && (
                            <>
                              <Tooltip
                                text={
                                  r.member.featured
                                    ? `Remove ${name} from the featured members on the home page. Their directory listing stays public.`
                                    : `Show ${name} in the featured members on the home page.`
                                }
                              >
                                <TextAction label={r.member.featured ? `Stop featuring ${name}` : `Feature ${name} on the home page`} onClick={() => void vm.toggleFeatured(r)}>
                                  {r.member.featured ? 'Unfeature' : 'Feature'}
                                </TextAction>
                              </Tooltip>
                              <span className="hidden sm:inline">
                                <Tooltip text={`Open ${name}’s public directory profile, as visitors see it.`}>
                                  <TextLink to={`/members/${r.member.slug}`} label={`Open ${name}’s public profile`}>
                                    View
                                  </TextLink>
                                </Tooltip>
                              </span>
                            </>
                          )}
                          {vm.canTerminate(r) && (
                            <Tooltip text={`End ${name}’s membership. Member rates and members-only access stop, the listing leaves the directory and home page, and they are emailed. You can reinstate it later.`}>
                              <TextAction label={`Terminate ${name}’s membership`} tone="danger" onClick={() => vm.askTerminate(r)}>
                                Terminate
                              </TextAction>
                            </Tooltip>
                          )}
                        </div>
                      </Td>
                    </Tr>
                  );
                })}
              </Table>
            </div>
            <Pagination
              page={vm.page}
              pageCount={vm.pageCount}
              total={vm.counts[vm.filter]}
              pageSize={MEMBERS_PAGE_SIZE}
              noun={['member', 'members']}
              onChange={goToPage}
              busy={vm.pageLoading}
            />
          </>
        )}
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
