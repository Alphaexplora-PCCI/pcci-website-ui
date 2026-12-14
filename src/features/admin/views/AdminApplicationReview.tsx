import { useParams } from 'react-router';
import { useApplicationReviewViewModel } from '../viewModels/useApplicationReviewViewModel';
import { formatBytes, formatDateTime, formatPesoStrict } from '../../../shared/utils/format';
import { Badge, Btn, Content, EmptyState, Facts, Field, FormSkeleton, Header, Notice, Section, TextAction } from './adminUi';
import { StatusBadge } from './adminStatus';

const CHOICES = [
  { id: 'approve' as const, title: 'Approve', body: 'Send the payment link. Membership starts once dues are paid.' },
  { id: 'decline' as const, title: 'Don’t approve', body: 'Tell the applicant what to fix so they can re-apply.' },
];

/** One application: applicant, documents, and the decision panel. */
export const AdminApplicationReview = () => {
  const { id = '' } = useParams();
  const vm = useApplicationReviewViewModel(id);
  const back = { to: '/admin/applications', label: 'All applications' };

  if (vm.isLoading) return <><Header title="Application" back={back} /><Content><FormSkeleton fields={4} /></Content></>;
  if (!vm.app) return <><Header title="Application not found" back={back} /><Content><EmptyState title="This application no longer exists." /></Content></>;
  const a = vm.app;

  return (
    <>
      <Header title={a.businessName} subtitle={`${a.reference} · submitted ${formatDateTime(a.submittedAt)}`} back={back} actions={<StatusBadge status={a.status} />} />
      <Content>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <Section title="Applicant">
              <Facts
                rows={[
                  ['Name', `${a.applicant.firstName} ${a.applicant.lastName}`],
                  ['Email', <a key="e" href={`mailto:${a.applicant.email}`} className="text-adm-primary-text underline underline-offset-[3px]">{a.applicant.email}</a>],
                  ['Contact no.', <span key="c" className="adm-num">{a.applicant.contactNumber}</span>],
                  ['Business', a.businessName],
                  ['Tier', vm.tier ? `${vm.tier.name}, ${formatPesoStrict(vm.tier.annualFee)} a year` : a.tierId],
                ]}
              />
            </Section>
            <Section title="Documents" aside={vm.missingDocs ? <Badge tone="danger">{vm.missingDocs} missing</Badge> : <Badge tone="success">All three received</Badge>}>
              <ul className="-my-2">
                {vm.documents.map((d) => (
                  <li key={d.id} className="grid grid-cols-1 gap-1 border-b border-adm-line py-3 last:border-0 sm:grid-cols-[220px_1fr] sm:gap-4">
                    <span className="text-sm text-adm-text">{d.label}</span>
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className={`adm-num text-[13px] ${d.file ? 'text-adm-muted' : 'text-adm-danger-text'}`}>{d.file ? `${d.file.fileName} (${formatBytes(d.file.size)})` : 'not uploaded'}</span>
                      {d.file?.documentId && (
                        <TextAction tone="link" onClick={() => vm.openDocument(d.file?.documentId)} label={`Open ${d.label}`}>
                          Open
                        </TextAction>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[13px] text-adm-muted">Each file opens in a new tab with a link that expires after five minutes.</p>
            </Section>
          </div>

          <aside className="lg:sticky lg:top-6">
            <Section title="Decision">
              {vm.paymentLink ? (
                <div className="space-y-3">
                  <Notice tone="success" title="Approved. The payment link was emailed.">
                    Sent to {a.applicant.email}.
                  </Notice>
                  <p className="adm-num break-all text-[13px] text-adm-text">{vm.paymentLink}</p>
                  <TextAction tone="link" onClick={vm.copyLink}>
                    Copy link
                  </TextAction>
                </div>
              ) : vm.canDecide ? (
                <div className="space-y-5">
                  <fieldset className="space-y-3">
                    <legend className="sr-only">Decision</legend>
                    {CHOICES.map((c) => (
                      <label key={c.id} className="flex cursor-pointer items-start gap-3">
                        <input type="radio" name="decision" checked={vm.decision === c.id} onChange={() => vm.setDecision(c.id)} className="mt-1 h-4 w-4 accent-[var(--adm-strong)]" />
                        <span>
                          <span className="block text-sm font-medium text-adm-strong">{c.title}</span>
                          <span className="block text-[13px] text-adm-muted">{c.body}</span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <Field
                    label={vm.decision === 'decline' ? 'Reason, sent to the applicant' : 'Note to the applicant'}
                    required={vm.decision === 'decline'}
                    hint={vm.decision === 'decline' ? 'For example: “Your Mayor’s Permit has expired. Please re-apply with the 2026 permit.”' : 'Optional.'}
                  >
                    <textarea rows={4} value={vm.note} onChange={(e) => vm.setNote(e.target.value)} className="adm-input resize-y" />
                  </Field>
                  <Btn
                    size="L"
                    fullWidth
                    variant={vm.decision === 'decline' ? 'danger' : 'default'}
                    loading={vm.busy === 'decide'}
                    disabled={vm.decision === 'decline' && vm.note.trim().length < 5}
                    onClick={() => void vm.submit()}
                  >
                    {vm.decision === 'decline' ? 'Send decision' : 'Approve & send payment link'}
                  </Btn>
                </div>
              ) : (
                <Facts
                  rows={[
                    ['Status', <StatusBadge key="s" status={a.status} />],
                    ['Note', a.reviewNote || 'None'],
                    ['Reviewed', a.reviewedAt ? formatDateTime(a.reviewedAt) : 'Not yet'],
                  ]}
                />
              )}
            </Section>
          </aside>
        </div>
      </Content>
    </>
  );
};
