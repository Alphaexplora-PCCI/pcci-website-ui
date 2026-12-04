import { Download } from 'lucide-react';
import { useAdminPaymentsViewModel, PAYMENT_TABS } from '../viewModels/useAdminPaymentsViewModel';
import { Modal } from '../../../shared/components/Modal';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { formatDate, formatPesoStrict, paymentMethodLabel } from '../../../shared/utils/format';
import { AdminPage, Blank, Btn, Facts, Field, Loading, RuledList, SearchField, Tabs, Toolbar } from './adminUi';

/** Payments & ORs: verify manual deposits, record Official Receipt numbers. */
export const AdminPayments = () => {
  const vm = useAdminPaymentsViewModel();
  const p = vm.selected;

  return (
    <AdminPage
      title="Payments & ORs"
      intro="Online payments confirm themselves. Bank deposits and checks need a match against the statement, and every paid transaction needs its Official Receipt number."
    >
      <Tabs label="Payments" items={PAYMENT_TABS.map((t) => ({ ...t, count: vm.counts[t.id] }))} value={vm.tab} onChange={vm.setTab} />
      <Toolbar>
        <SearchField value={vm.query} onChange={vm.setQuery} placeholder="Search payer, business or receipt" />
        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="text-sm text-slate">
            {vm.visible.length} {vm.visible.length === 1 ? 'payment' : 'payments'} · <span className="font-semibold text-ink tabular-nums">{formatPesoStrict(vm.totalVisible)}</span>
          </span>
          <Btn tone="ghost" size="sm" onClick={vm.exportCsv} disabled={!vm.visible.length}>
            <Download className="h-4 w-4" /> Export CSV
          </Btn>
        </div>
      </Toolbar>

      <div className="mt-6">
        {vm.isLoading ? (
          <Loading />
        ) : vm.visible.length === 0 ? (
          <Blank title="All clear" body={vm.tab === 'verify' ? 'No deposits are waiting for verification.' : vm.tab === 'or' ? 'Every paid transaction has its OR.' : 'No payments match.'} />
        ) : (
          <RuledList>
            {vm.visible.map((x) => (
              <li key={x.id} className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-[5rem_1fr_7rem_13.5rem] sm:items-center sm:gap-5">
                <span className="text-sm text-slate">{formatDate(x.date, { month: 'short', day: 'numeric' })}</span>
                <button type="button" onClick={() => vm.open(x.id)} className="group min-w-0 text-left">
                  <span className="block font-display text-lg font-bold text-night group-hover:text-cobalt">
                    {x.accountName ?? (x.billing.businessName || `${x.payer.firstName} ${x.payer.lastName}`)}
                  </span>
                  <span className="block truncate text-sm text-slate">
                    {x.description} · {paymentMethodLabel[x.method]}
                  </span>
                </button>
                <span className="font-display text-lg font-bold text-night tabular-nums sm:text-right">{formatPesoStrict(x.total)}</span>
                <span className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {vm.isToVerify(x) ? (
                    <>
                      <Btn size="sm" tone="primary" busy={vm.busy === `verify-${x.id}`} onClick={() => void vm.verify(x.id)}>
                        Verify
                      </Btn>
                      <Btn size="sm" tone="ghost" onClick={() => { vm.open(x.id); vm.setRejecting(true); }}>
                        Can’t match
                      </Btn>
                    </>
                  ) : vm.isOrDue(x) ? (
                    <Btn size="sm" tone="gold" onClick={() => vm.open(x.id)}>
                      Record OR
                    </Btn>
                  ) : x.orNumber ? (
                    <span className="text-sm font-semibold text-ink">{x.orNumber}</span>
                  ) : (
                    <StatusBadge status={x.status} />
                  )}
                </span>
              </li>
            ))}
          </RuledList>
        )}
      </div>

      <Modal
        open={!!p}
        onClose={vm.close}
        title={p ? `${p.receiptNo}` : 'Payment'}
        size="lg"
        footer={
          p && vm.isToVerify(p) ? (
            vm.rejecting ? (
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Btn tone="ghost" onClick={() => vm.setRejecting(false)}>Back</Btn>
                <Btn tone="danger" busy={vm.busy === 'reject'} disabled={vm.reason.trim().length < 5} onClick={vm.reject}>
                  Notify payer
                </Btn>
              </div>
            ) : (
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Btn tone="danger" onClick={() => vm.setRejecting(true)}>Can’t match deposit</Btn>
                <Btn tone="primary" busy={vm.busy === `verify-${p.id}`} onClick={async () => { if (await vm.verify(p.id)) vm.close(); }}>
                  Verify payment
                </Btn>
              </div>
            )
          ) : p && vm.isOrDue(p) ? (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Btn tone="ghost" onClick={vm.close}>Later</Btn>
              <Btn tone="gold" busy={vm.busy === 'or'} disabled={vm.orNumber.trim().length < 3} onClick={vm.issueOr}>
                Record Official Receipt
              </Btn>
            </div>
          ) : undefined
        }
      >
        {p && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={p.status} />
              <span className="font-display text-2xl font-extrabold text-night tabular-nums">{formatPesoStrict(p.total)}</span>
              <span className="text-sm text-slate">via {paymentMethodLabel[p.method]}</span>
            </div>
            <Facts
              rows={[
                ['For', p.eventTitle ? `${p.description}` : p.description],
                ['Date', formatDate(p.date)],
                ['Items', p.items.map((i) => `${i.quantity} × ${i.label} @ ${formatPesoStrict(i.unitPrice)}`).join('; ')],
                ['Paid by', `${p.payer.firstName} ${p.payer.lastName} · ${p.payer.email}`],
                ['Contact no.', p.payer.contactNumber],
              ]}
            />
            <div>
              <h3 className="font-display text-lg font-bold text-night">Official Receipt details</h3>
              <div className="mt-2">
                <Facts
                  rows={[
                    ['Registered name', p.billing.businessName || '—'],
                    ['Address', p.billing.businessAddress || '—'],
                    ['TIN', p.billing.tin || '—'],
                    ['OR number', p.orNumber ?? (p.orIssued ? 'Issued' : 'Not yet issued')],
                  ]}
                />
              </div>
            </div>
            {p.rejectReason && <Facts rows={[['Not matched', p.rejectReason]]} />}
            {vm.isToVerify(p) && !vm.rejecting && (
              <p className="text-sm text-slate">Check that a deposit of {formatPesoStrict(p.total)} under this name appears in the chamber’s bank statement before verifying.</p>
            )}
            {vm.isToVerify(p) && vm.rejecting && (
              <Field label="What should the payer know?" hint="e.g. “No deposit found for Nov 30. Please send a clearer photo of the slip.”">
                <textarea rows={3} value={vm.reason} onChange={(e) => vm.setReason(e.target.value)} className="field-input resize-y" />
              </Field>
            )}
            {vm.isOrDue(p) && (
              <Field label="OR number" hint="As printed on the Official Receipt booklet.">
                <input value={vm.orNumber} onChange={(e) => vm.setOrNumber(e.target.value)} placeholder="OR 0001288" className="field-input" autoFocus />
              </Field>
            )}
          </div>
        )}
      </Modal>
    </AdminPage>
  );
};
