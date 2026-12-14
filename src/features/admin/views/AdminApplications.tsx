import { useNavigate } from 'react-router';
import { useAdminApplicationsViewModel, APPLICATION_FILTERS } from '../viewModels/useAdminApplicationsViewModel';
import { formatDateTime } from '../../../shared/utils/format';
import { Content, EmptyState, Header, Searchbar, Table, Tabs, Td, TextLink, Tr, TableSkeleton } from './adminUi';
import { StatusBadge } from './adminStatus';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';

const HEAD = ['Business', { label: 'Tier', className: 'hidden md:table-cell' }, { label: 'Submitted', className: 'hidden lg:table-cell' }, { label: 'Documents', className: 'hidden md:table-cell' }, 'Status', { label: 'Open', srOnly: true, className: 'hidden sm:table-cell' }];

/** Applications, the vetting queue as a table; a row opens the review page. */
export const AdminApplications = () => {
  const vm = useAdminApplicationsViewModel();
  const navigate = useNavigate();
  return (
    <>
      <Header title="Applications" subtitle="Check each applicant’s documents. Approving sends a payment link; membership starts once dues are paid." />
      <Content className="space-y-4">
        <Tabs label="Application status" items={APPLICATION_FILTERS.map((f) => ({ ...f, count: vm.countsLoading ? null : (vm.counts[f.id] ?? 0) }))} value={vm.filter} onChange={vm.setFilter} />
        <Searchbar value={vm.query} onChange={vm.setQuery} placeholder="Search business, name or reference…" />
        {vm.isLoading ? (
          <TableSkeleton head={HEAD} label="Loading applications" />
        ) : vm.visible.length === 0 ? (
          <EmptyState title={vm.query ? `No applications match “${vm.query}”.` : vm.filter === 'PENDING_REVIEW' ? 'No applications are waiting for review.' : 'No applications here.'} />
        ) : (
          <>
          <Table head={HEAD}>
            {vm.visible.map((a) => (
              <Tr key={a.id} onClick={() => navigate(a.id)}>
                <Td className="w-full max-w-0">
                  <span className="block truncate font-medium text-adm-strong">{a.businessName}</span>
                  <span className="block truncate text-[13px] text-adm-muted">
                    {a.applicant.firstName} {a.applicant.lastName} · {a.reference}
                  </span>
                </Td>
                <Td className="hidden md:table-cell">{vm.tierName(a)}</Td>
                <Td className="hidden whitespace-nowrap tabular-nums lg:table-cell">{formatDateTime(a.submittedAt)}</Td>
                <Td className="hidden tabular-nums md:table-cell">{a.documents.length} of 3</Td>
                <Td>
                  <StatusBadge status={a.status} />
                </Td>
                <Td stop className="hidden text-right sm:table-cell">
                  <TextLink to={a.id} label={`Review ${a.businessName}`}>
                    Review
                  </TextLink>
                </Td>
              </Tr>
            ))}
          </Table>
          <LoadMoreSentinel list={vm.more} tone="admin" />
          </>
        )}
      </Content>
    </>
  );
};
