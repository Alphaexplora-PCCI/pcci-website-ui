import { useAdminPaymentsViewModel, PAYMENT_TABS } from '../viewModels/useAdminPaymentsViewModel';
import { formatDate, formatDateTimeFull, formatPesoStrict, paymentMethodLabel } from '../../../shared/utils/format';
import type { AdminPayment } from '../../../shared/models/types';
import { Btn, Content, EmptyState, Facts, Field, Header, Modal, Searchbar, Table, Tabs, Td, Tr, TableSkeleton } from './adminUi';
import { StatusBadge } from './adminStatus';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { Skel } from '../../../shared/components/Skeleton';

const HEAD = [{ label: 'Date & time', className: 'hidden sm:table-cell' }, 'Payer', { label: 'Method', className: 'hidden lg:table-cell' }, { label: 'Amount', className: 'text-right' }, { label: 'Status', className: 'hidden md:table-cell' }, { label: 'Actions', srOnly: true, className: 'hidden md:table-cell' }];

/** The process, step by step, for whoever is on Payments duty. */
const HowItWorks = () => (
  <details className="adm-panel group px-5 py-4">
    <summary className="cursor-pointer text-sm font-medium text-adm-strong select-none">How payments and ORs work</summary>
    <ol className="mt-3 list-decimal space-y-2 pl-5 text-[13px] leading-relaxed text-adm-text">
      <li>
        <strong className="font-medium text-adm-strong">A payment comes in.</strong> Dues and event registrations are paid online through PayMongo (GCash, Maya, QR Ph,
        card or online banking). They confirm themselves and show as Paid; there is nothing to verify by hand.
      </li>
      <li>
        <strong className="font-medium text-adm-strong">Issue an OR when someone asks.</strong> Every payer gets an Acknowledgement Receipt. It tells them to go to
        the main office or message the chamber if they want an OR. Get their registered business name, address and TIN, and issue the invoice from the official
        booklet or system.
      </li>
      <li>
        <strong className="font-medium text-adm-strong">Record its number here.</strong> Search the receipt number from their Acknowledgement Receipt, open the
        payment and type the OR / invoice number. It is added to the payer’s receipt and the payment moves to <em>OR recorded</em>.
      </li>
      <li>
        <strong className="font-medium text-adm-strong">Keep the log.</strong> Every payment shows when it was recorded and when its OR was recorded. Export CSV
        for the Treasurer’s monthly report.
      </li>
    </ol>
  </details>
);

/** Timeline of what happened to a payment, with dates and times (Manila). */
const PaymentLog = ({ p }: { p: AdminPayment }) => {
  const rows: [string, string | null][] = [
    ['Payment recorded', p.createdAt ?? null],
    ...(p.orIssuedAt ? ([['OR / invoice number recorded', p.orIssuedAt]] as [string, string | null][]) : []),
  ];
  return (
    <div>
      <p className="adm-sigma mb-2">Log</p>
      <ol className="space-y-2 border-l border-adm-line pl-4">
        {rows.map(([label, at]) => (
          <li key={label} className="relative text-[13px]">
            <span className={`absolute top-1.5 -left-[21px] h-2 w-2 rounded-full ${at ? 'bg-adm-strong' : 'border border-adm-line-strong bg-adm-panel'}`} aria-hidden />
            <span className={at ? 'text-adm-text' : 'text-adm-muted'}>{label}</span>
            <span className="adm-num ml-2 text-adm-muted">{at ? formatDateTimeFull(at) : 'Pending'}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};

/** Payments & ORs: every payment (all online), and the OR / Sales Invoice numbers recorded for them. */
export const AdminPayments = () => {
  const vm = useAdminPaymentsViewModel();
  const p = vm.selected;
  const name = (x: NonNullable<typeof p>) => x.accountName ?? (x.billing.businessName || `${x.payer.firstName} ${x.payer.lastName}`);

  return (
    <>
      <Header
        title="Payments & ORs"
        subtitle="All payments are online and confirm themselves. When a payer asks for an OR, record its number here."
        actions={
          <Btn variant="tertiary" onClick={() => void vm.exportCsv()} loading={vm.exporting} disabled={!vm.countVisible}>
            Export CSV
          </Btn>
        }
      />
      <Content className="space-y-4">
        <HowItWorks />
        <Tabs label="Payments" items={PAYMENT_TABS.map((t) => ({ ...t, count: vm.countsLoading ? null : vm.counts[t.id] }))} value={vm.tab} onChange={vm.setTab} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Searchbar value={vm.query} onChange={vm.setQuery} placeholder="Search payer, business or receipt…" />
          {vm.countsLoading ? (
            <Skel className="h-3.5 w-40" />
          ) : (
            <span className="text-[13px] text-adm-muted">
              {vm.countVisible} {vm.countVisible === 1 ? 'payment' : 'payments'} · <span className="adm-num text-adm-text">{formatPesoStrict(vm.totalVisible)}</span>
            </span>
          )}
        </div>
        {vm.isLoading ? (
          <TableSkeleton head={HEAD} main={1} label="Loading payments" />
        ) : vm.visible.length === 0 ? (
          <EmptyState title={vm.tab === 'or' ? 'No OR numbers recorded yet.' : 'No payments match.'} />
        ) : (
          <>
          <Table head={HEAD}>
            {vm.visible.map((x) => (
              <Tr key={x.id} onClick={() => vm.open(x.id)}>
                <Td className="adm-num hidden text-[13px] whitespace-nowrap sm:table-cell">{x.createdAt ? formatDateTimeFull(x.createdAt) : formatDate(x.date)}</Td>
                <Td className="w-full max-w-0">
                  <span className="block truncate font-medium text-adm-strong">{name(x)}</span>
                  <span className="block truncate text-[13px] text-adm-muted">{x.description}</span>
                  <span className="mt-1 block md:hidden">{x.orNumber ? <span className="text-[13px] font-medium">{x.orNumber}</span> : <StatusBadge status={x.status} />}</span>
                </Td>
                <Td className="hidden whitespace-nowrap lg:table-cell">{paymentMethodLabel[x.method]}</Td>
                <Td className="adm-num text-right text-adm-strong">{formatPesoStrict(x.total)}</Td>
                <Td className="hidden md:table-cell">{x.orNumber ? <span className="text-[13px] font-medium whitespace-nowrap">{x.orNumber}</span> : <StatusBadge status={x.status} />}</Td>
                <Td stop className="hidden text-right md:table-cell">
                  <div className="flex items-center justify-end gap-3">
                    {vm.canRecordOr(x) && (
                      <Btn size="S" variant="secondary" onClick={() => vm.open(x.id)}>
                        Record OR
                      </Btn>
                    )}
                  </div>
                </Td>
              </Tr>
            ))}
          </Table>
          <LoadMoreSentinel list={vm.more} tone="admin" />
          </>
        )}
      </Content>

      <Modal
        open={!!p}
        onClose={vm.close}
        title={p ? `Payment ${p.receiptNo}` : 'Payment'}
        wide
        footer={
          p && vm.canRecordOr(p) ? (
            <>
              <Btn variant="tertiary" onClick={vm.close}>Later</Btn>
              <Btn loading={vm.busy === 'or'} disabled={vm.orNumber.trim().length < 3} onClick={vm.issueOr}>
                Record Official Receipt
              </Btn>
            </>
          ) : undefined
        }
      >
        {p && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={p.status} />
              <span className="adm-num text-[20px] text-adm-strong">{formatPesoStrict(p.total)}</span>
              <span className="text-[13px] text-adm-muted">via {paymentMethodLabel[p.method]}</span>
            </div>
            <Facts
              rows={[
                ['For', p.description],
                ['Date & time', p.createdAt ? formatDateTimeFull(p.createdAt) : formatDate(p.date)],
                ['Items', p.items.map((i) => `${i.quantity} × ${i.label} @ ${formatPesoStrict(i.unitPrice)}`).join('; ')],
                ['Paid by', `${p.payer.firstName} ${p.payer.lastName} · ${p.payer.email}`],
                ['Contact no.', p.payer.contactNumber],
                ...(p.orNumber ? ([['OR / invoice no.', p.orNumber]] as [string, string][]) : []),
                // Only older payments carry invoice details; the website no longer collects them.
                ...(p.invoiceRequested && p.billing.businessName
                  ? ([
                      ['Registered name', p.billing.businessName],
                      ['Registered address', p.billing.businessAddress || 'Not given'],
                      ['Business TIN', p.billing.tin || 'Not given'],
                    ] as [string, string][])
                  : []),
                ...(p.rejectReason ? ([['Why it failed', p.rejectReason]] as [string, string][]) : []),
              ]}
            />
            <PaymentLog p={p} />
            {vm.canRecordOr(p) && (
              <Field label="OR / invoice number" required hint="As printed on the BIR Sales/Service Invoice (or Official Receipt) booklet.">
                <input value={vm.orNumber} onChange={(e) => vm.setOrNumber(e.target.value)} placeholder="OR 0001288" className="adm-input" autoFocus />
              </Field>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};
