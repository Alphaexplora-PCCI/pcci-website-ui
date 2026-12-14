import { FileText } from 'lucide-react';
import { usePaymentsViewModel } from '../viewModels/usePaymentsViewModel';
import { ReceiptSheet } from '../../../shared/components/ReceiptSheet';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { EmptyState } from '../../../shared/components/EmptyState';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { formatDate, formatPesoStrict, paymentMethodLabel } from '../../../shared/utils/format';
import { PanelSkeleton } from '../../../shared/components/Skeleton';

/** Portal › Payments & receipts. */
export const PortalPayments = () => {
  const vm = usePaymentsViewModel();
  if (vm.isLoading) return <PanelSkeleton rows={4} />;
  if (!vm.payments.length) return <EmptyState title="No payments yet" body="Dues and event payments will be listed here with downloadable receipts." />;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-bold text-navy-900">Payment history</h2>
        <p className="text-sm text-slate">Total paid: <span className="font-semibold text-ink">{formatPesoStrict(vm.totalPaid)}</span></p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="hidden w-full text-left text-sm md:table">
          <thead className="bg-surface text-xs tracking-wide text-slate uppercase">
            <tr>
              <th className="px-5 py-3 font-semibold">Date</th>
              <th className="px-5 py-3 font-semibold">Description</th>
              <th className="px-5 py-3 font-semibold">Method</th>
              <th className="px-5 py-3 text-right font-semibold">Amount</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {vm.payments.map((p) => (
              <tr key={p.id}>
                <td className="whitespace-nowrap px-5 py-4 text-slate">{formatDate(p.date)}</td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-ink">{p.description}</p>
                  <p className="text-xs text-slate">{p.receiptNo}{p.orNumber ? ` · OR ${p.orNumber}` : ''}</p>
                </td>
                <td className="px-5 py-4 text-slate">{paymentMethodLabel[p.method]}</td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-ink">{formatPesoStrict(p.total)}</td>
                <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                <td className="px-5 py-4 text-right">
                  <button type="button" onClick={() => vm.setReceipt(p)} className="inline-flex items-center gap-1.5 font-semibold text-royal-600 hover:text-navy-900">
                    <FileText className="h-4 w-4" /> Receipt
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="divide-y divide-line md:hidden">
          {vm.payments.map((p) => (
            <li key={p.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-ink">{p.description}</p>
                <p className="shrink-0 font-bold text-navy-900">{formatPesoStrict(p.total)}</p>
              </div>
              <p className="mt-1 text-sm text-slate">{formatDate(p.date)} · {paymentMethodLabel[p.method]}</p>
              <div className="mt-3 flex items-center justify-between">
                <StatusBadge status={p.status} />
                <button type="button" onClick={() => vm.setReceipt(p)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600">
                  <FileText className="h-4 w-4" /> Receipt
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <LoadMoreSentinel list={vm.more} />
      <p className="mt-3 text-xs text-slate">An Acknowledgement Receipt is ready right after you pay. Need an Official Receipt? Visit the main office or message us; the details are on the receipt.</p>
      <ReceiptSheet payment={vm.receipt} open={Boolean(vm.receipt)} onClose={() => vm.setReceipt(null)} />
    </div>
  );
};
