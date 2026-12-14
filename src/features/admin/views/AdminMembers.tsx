import { useAdminMembersViewModel, MEMBER_FILTERS } from '../viewModels/useAdminMembersViewModel';
import { daysUntil, formatDate } from '../../../shared/utils/format';
import { Btn, Content, EmptyState, Header, Searchbar, Table, Tabs, Td, TextAction, TextLink, Tr, TableSkeleton } from './adminUi';
import { StatusBadge } from './adminStatus';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';

const HEAD = ['Business', { label: 'Industry', className: 'hidden xl:table-cell' }, { label: 'Membership', className: 'hidden md:table-cell' }, { label: 'Renewal', className: 'hidden lg:table-cell' }, { label: 'Actions', srOnly: true }];

/** Members, directory listings joined to portal accounts. */
export const AdminMembers = () => {
  const vm = useAdminMembersViewModel();
  return (
    <>
      <Header
        title="Members"
        subtitle="Directory listings and their portal accounts. Feature members on the home page, send renewal reminders and list newly active members."
        actions={
          <Btn variant="tertiary" onClick={() => void vm.exportCsv()} loading={vm.exporting} disabled={!vm.counts[vm.filter]}>
            Export CSV
          </Btn>
        }
      />
      <Content className="space-y-4">
        <Tabs label="Member filter" items={MEMBER_FILTERS.map((f) => ({ ...f, count: vm.countsLoading ? null : vm.counts[f.id] }))} value={vm.filter} onChange={vm.setFilter} />
        <Searchbar value={vm.query} onChange={vm.setQuery} placeholder="Search business, industry or email…" />
        {vm.isLoading ? (
          <TableSkeleton head={HEAD} label="Loading members" />
        ) : vm.visible.length === 0 ? (
          <EmptyState title="No members here." />
        ) : (
          <>
          <Table head={HEAD}>
            {vm.visible.map((r) => {
              const name = vm.nameOf(r);
              const acc = r.account;
              const days = daysUntil(acc?.expiresOn ?? null);
              const due = acc && (vm.isDue(r) || acc.status === 'EXPIRED');
              return (
                <Tr key={r.key}>
                  <Td className="w-full max-w-0">
                    <div className="flex items-center">
                      
                      <span className="min-w-0">
                        <span className="flex items-baseline gap-1.5 font-medium text-adm-strong">
                          <span className="truncate">{name}</span>
                          {r.member?.featured && <span className="shrink-0 text-[12px] font-normal text-adm-muted">· featured</span>}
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
                        <span className="block">{r.member.industry}</span>
                        <span className="block text-[13px] text-adm-muted">Brgy. {r.member.barangay}</span>
                      </>
                    ) : (
                      'Not listed'
                    )}
                  </Td>
                  <Td className="hidden md:table-cell">{acc ? <StatusBadge status={acc.status} /> : <span className="text-[13px] text-adm-muted">Listing only</span>}</Td>
                  <Td className={`hidden whitespace-nowrap lg:table-cell ${due ? 'text-adm-danger-text' : ''}`}>
                    {acc?.expiresOn ? (acc.status === 'EXPIRED' ? `Expired ${formatDate(acc.expiresOn)}` : days !== null && days <= 30 ? `${formatDate(acc.expiresOn, { month: 'short', day: 'numeric' })} · ${days} days left` : formatDate(acc.expiresOn)) : 'Not set'}
                  </Td>
                  <Td className="text-right">
                    <div className="flex items-center justify-end gap-4">
                      {due && (
                        <TextAction label={`Send ${name} a renewal reminder`} disabled={vm.busy === `remind-${r.key}`} onClick={() => void vm.remind(r)}>
                          Send reminder
                        </TextAction>
                      )}
                      {!r.member && acc?.status === 'ACTIVE' && (
                        <TextAction disabled={vm.busy === `list-${r.key}`} onClick={() => void vm.list(r)}>
                          Add to directory
                        </TextAction>
                      )}
                      {r.member && (
                        <>
                          <TextAction label={r.member.featured ? `Stop featuring ${name}` : `Feature ${name} on the home page`} onClick={() => void vm.toggleFeatured(r)}>
                            {r.member.featured ? 'Unfeature' : 'Feature'}
                          </TextAction>
                          <span className="hidden sm:inline">
                            <TextLink to={`/members/${r.member.slug}`} label={`Open ${name}’s public profile`}>
                              View
                            </TextLink>
                          </span>
                        </>
                      )}
                    </div>
                  </Td>
                </Tr>
              );
            })}
          </Table>
          <LoadMoreSentinel list={vm.more} tone="admin" />
          </>
        )}
        {!vm.isLoading && vm.visible.length > 0 && <p className="text-[13px] text-adm-muted">{vm.counts[vm.filter] === 1 ? '1 member' : `${vm.counts[vm.filter]} members`}</p>}
      </Content>
    </>
  );
};
