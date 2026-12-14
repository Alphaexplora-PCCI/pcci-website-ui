import { ArrowRight } from 'lucide-react';
import { EMAIL_CHANGE_TABS, useAdminEmailChangesViewModel } from '../viewModels/useAdminEmailChangesViewModel';
import { formatDateTimeFull } from '../../../shared/utils/format';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { Badge, Btn, Confirm, Content, EmptyState, Field, Header, Modal, Searchbar, Table, TableSkeleton, Tabs, Td, Tr } from './adminUi';

const HEAD = ['Member', 'Email change', { label: 'Requested', className: 'hidden md:table-cell' }, { label: 'Actions', srOnly: true }];

/** Email changes: members ask for a new login email; the Secretariat approves or rejects it. */
export const AdminEmailChanges = () => {
  const vm = useAdminEmailChangesViewModel();
  return (
    <>
      <Header
        title="Email changes"
        subtitle="Members can change their name themselves, but a new login email takes effect only after you approve it. Check that the request really came from the member (call or message them if unsure)."
      />
      <Content className="space-y-4">
        <Tabs label="Requests" items={EMAIL_CHANGE_TABS.map((t) => ({ ...t, count: vm.counts ? vm.counts[t.id] : null }))} value={vm.status} onChange={vm.setStatus} />
        <Searchbar value={vm.query} onChange={vm.setQuery} placeholder="Search name, business, member ID or email…" />
        {vm.isLoading ? (
          <TableSkeleton head={HEAD} label="Loading requests" />
        ) : vm.items.length === 0 ? (
          <EmptyState title={vm.query ? `No requests match “${vm.query}”.` : vm.status === 'PENDING' ? 'No email changes waiting for review.' : 'Nothing here yet.'} />
        ) : (
          <>
            <Table head={HEAD}>
              {vm.items.map((r) => (
                <Tr key={r.id}>
                  <Td className="max-w-0 min-w-48">
                    <span className="block truncate font-medium text-adm-strong">{r.account.name}</span>
                    <span className="block truncate text-[13px] text-adm-muted">
                      {r.account.businessName}
                      {r.account.memberId ? ` · ${r.account.memberId}` : ''}
                    </span>
                  </Td>
                  <Td className="w-full">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px]">
                      <span className="text-adm-muted line-through decoration-adm-line-strong">{r.oldEmail}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-adm-faint" aria-label="to" />
                      <span className="font-medium text-adm-strong">{r.newEmail}</span>
                    </span>
                    {r.status === 'REJECTED' && r.reason && <span className="mt-0.5 block text-[13px] text-adm-muted">Reason: {r.reason}</span>}
                    {r.status === 'PENDING' && r.account.currentEmail !== r.oldEmail && (
                      <span className="mt-0.5 block text-[13px] text-adm-warning-text">The account email has changed since this request ({r.account.currentEmail}).</span>
                    )}
                  </Td>
                  <Td className="adm-num hidden text-[13px] md:table-cell">
                    {formatDateTimeFull(r.createdAt)}
                    {r.decidedAt && <span className="block text-adm-muted">Decided {formatDateTimeFull(r.decidedAt)}</span>}
                  </Td>
                  <Td className="text-right">
                    {r.status === 'PENDING' ? (
                      <div className="flex justify-end gap-2">
                        <Btn size="S" onClick={() => vm.setToApprove(r)}>
                          Approve
                        </Btn>
                        <Btn size="S" variant="danger-light" onClick={() => vm.openReject(r)}>
                          Reject
                        </Btn>
                      </div>
                    ) : (
                      <Badge tone={r.status === 'APPROVED' ? 'success' : 'danger'}>{r.status === 'APPROVED' ? 'Approved' : 'Rejected'}</Badge>
                    )}
                  </Td>
                </Tr>
              ))}
            </Table>
            <LoadMoreSentinel list={vm.list} tone="admin" />
          </>
        )}
      </Content>

      <Confirm
        open={!!vm.toApprove}
        onClose={() => vm.setToApprove(null)}
        title="Approve this email change?"
        confirmLabel="Approve"
        busy={vm.busy === `approve-${vm.toApprove?.id}`}
        onConfirm={() => void vm.approve()}
      >
        <strong>{vm.toApprove?.account.name}</strong> will log in with <strong>{vm.toApprove?.newEmail}</strong> from now on. Receipts and notices go to the new address. Both addresses
        are emailed about the change.
      </Confirm>

      <Modal
        open={!!vm.toReject}
        onClose={() => vm.setToReject(null)}
        title="Reject this email change?"
        footer={
          <>
            <Btn variant="tertiary" onClick={() => vm.setToReject(null)} disabled={vm.busy === 'reject'}>
              Back
            </Btn>
            <Btn variant="danger" loading={vm.busy === 'reject'} disabled={vm.reason.trim().length < 5} onClick={() => void vm.reject()}>
              Reject request
            </Btn>
          </>
        }
      >
        <p className="text-sm text-adm-text">
          The login email stays <strong>{vm.toReject?.oldEmail}</strong>. The member is emailed with your reason and can send a new request.
        </p>
        <Field label="Reason" required hint="e.g. “We couldn’t confirm the request with you. Please call the Secretariat.”" className="mt-4">
          <textarea rows={3} value={vm.reason} onChange={(e) => vm.setReason(e.target.value)} className="adm-input resize-y" />
        </Field>
      </Modal>
    </>
  );
};
