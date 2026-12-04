import { Copy, FileText } from 'lucide-react';
import { useAdminApplicationsViewModel, APPLICATION_FILTERS } from '../viewModels/useAdminApplicationsViewModel';
import { Modal } from '../../../shared/components/Modal';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { formatBytes, formatDateTime, formatPesoStrict } from '../../../shared/utils/format';
import { AdminPage, Blank, Btn, Facts, Field, Loading, RuledList, SearchField, Tabs, Toolbar } from './adminUi';

/** Applications: vetting queue → document check → approve (payment link) or decline. */
export const AdminApplications = () => {
  const vm = useAdminApplicationsViewModel();
  const s = vm.selected;
  const tier = s ? vm.tierOf(s) : undefined;

  return (
    <AdminPage title="Applications" intro="Check each applicant’s documents. Approving sends a payment link; membership starts once dues are paid.">
      <Tabs label="Application status" items={APPLICATION_FILTERS.map((f) => ({ ...f, count: vm.counts[f.id] ?? 0 }))} value={vm.filter} onChange={vm.setFilter} />
      <Toolbar>
        <SearchField value={vm.query} onChange={vm.setQuery} placeholder="Search business, name or reference" />
      </Toolbar>

      <div className="mt-6">
        {vm.isLoading ? (
          <Loading />
        ) : vm.visible.length === 0 ? (
          <Blank title="Nothing here" body={vm.filter === 'PENDING_REVIEW' ? 'No applications are waiting for review.' : 'No applications match.'} />
        ) : (
          <RuledList>
            {vm.visible.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => vm.open(a.id)} className="group grid w-full grid-cols-1 gap-2 py-4 text-left sm:grid-cols-[1fr_10rem_auto] sm:items-center sm:gap-6">
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-bold text-night group-hover:text-cobalt">{a.businessName}</span>
                    <span className="block text-sm text-slate">
                      {a.applicant.firstName} {a.applicant.lastName} · {vm.tierOf(a)?.name ?? a.tierId} · {a.reference}
                    </span>
                  </span>
                  <span className="text-sm text-slate">{formatDateTime(a.submittedAt)}</span>
                  <StatusBadge status={a.status} className="justify-self-start sm:justify-self-end" />
                </button>
              </li>
            ))}
          </RuledList>
        )}
      </div>

      <Modal
        open={!!s}
        onClose={vm.close}
        title={s?.businessName ?? 'Application'}
        size="lg"
        footer={
          s && s.status === 'PENDING_REVIEW' && !vm.paymentLink ? (
            vm.declining ? (
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Btn tone="ghost" onClick={() => vm.setDeclining(false)}>
                  Back
                </Btn>
                <Btn tone="danger" busy={vm.busy === 'decline'} onClick={vm.decline} disabled={vm.note.trim().length < 5}>
                  Send decision
                </Btn>
              </div>
            ) : (
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Btn tone="danger" onClick={() => vm.setDeclining(true)}>
                  Don’t approve
                </Btn>
                <Btn tone="primary" busy={vm.busy === 'approve'} onClick={vm.approve}>
                  Approve & send payment link
                </Btn>
              </div>
            )
          ) : undefined
        }
      >
        {s && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={s.status} />
              <span className="text-sm text-slate">
                {s.reference} · submitted {formatDateTime(s.submittedAt)}
              </span>
            </div>

            {vm.paymentLink && (
              <div className="rounded-2xl bg-jade/10 px-4 py-3 text-[15px]">
                <p className="font-semibold text-night">Approved. Payment link emailed to {s.applicant.email}:</p>
                <div className="mt-2 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-lg bg-white px-3 py-2 text-sm">{`${window.location.origin}${vm.paymentLink}`}</code>
                  <Btn tone="ghost" size="sm" onClick={() => void navigator.clipboard?.writeText(`${window.location.origin}${vm.paymentLink}`)}>
                    <Copy className="h-4 w-4" /> Copy
                  </Btn>
                </div>
              </div>
            )}

            <Facts
              rows={[
                ['Applicant', `${s.applicant.firstName} ${s.applicant.lastName}`],
                ['Email', <a key="e" href={`mailto:${s.applicant.email}`} className="text-cobalt hover:underline">{s.applicant.email}</a>],
                ['Contact no.', s.applicant.contactNumber],
                ['Business', s.businessName],
                ['Tier', tier ? `${tier.name} · ${formatPesoStrict(tier.annualFee)} a year` : s.tierId],
              ]}
            />

            <div>
              <h3 className="font-display text-lg font-bold text-night">Documents</h3>
              <RuledList className="mt-2">
                {vm.docs.map((d) => {
                  const file = s.documents.find((x) => x.id === d.id);
                  return (
                    <li key={d.id} className="flex items-center gap-3 py-3">
                      <FileText className={`h-5 w-5 shrink-0 ${file ? 'text-cobalt' : 'text-maroon-700'}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold text-ink">{d.label}</span>
                        <span className="block truncate text-sm text-slate">{file ? `${file.fileName} · ${formatBytes(file.size)}` : 'Missing'}</span>
                      </span>
                    </li>
                  );
                })}
              </RuledList>
              <p className="mt-2 text-xs text-slate">File previews open once uploads are stored by the Node.js API.</p>
            </div>

            {s.reviewNote && s.status !== 'PENDING_REVIEW' && (
              <Facts rows={[['Review note', s.reviewNote], ['Reviewed', s.reviewedAt ? formatDateTime(s.reviewedAt) : '—']]} />
            )}

            {s.status === 'PENDING_REVIEW' && !vm.paymentLink && (
              <Field
                label={vm.declining ? 'Reason (sent to the applicant)' : 'Note to the applicant (optional)'}
                hint={vm.declining ? 'Say what to fix, e.g. “Mayor’s Permit is expired — please re-apply with the 2026 permit.”' : undefined}
              >
                <textarea rows={3} value={vm.note} onChange={(e) => vm.setNote(e.target.value)} className="field-input resize-y" />
              </Field>
            )}
          </div>
        )}
      </Modal>
    </AdminPage>
  );
};
