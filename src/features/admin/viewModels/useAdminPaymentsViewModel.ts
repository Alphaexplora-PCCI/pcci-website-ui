import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchAllPayments, fetchPaymentSummary, fetchPaymentsPage, issueOfficialReceipt } from '../../../shared/models/adminService';
import type { AdminPayment } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { formatDateTimeFull, paymentMethodLabel } from '../../../shared/utils/format';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { notify, useAdminAction, useAdminData, useAdminList } from './adminStore';

export type PaymentTab = 'all' | 'or';
export const PAYMENT_TABS: { id: PaymentTab; label: string }[] = [
  { id: 'all', label: 'All payments' },
  { id: 'or', label: 'OR recorded' },
];

type Summary = Record<PaymentTab, { count: number; total: number }>;
const EMPTY: Summary = { or: { count: 0, total: 0 }, all: { count: 0, total: 0 } };

/**
 * ViewModel for Admin › Payments & ORs: every payment (all online), and
 * the OR / Sales Invoice number for payers who ask for one at the office
 * or by message.
 * One batch of the open tab at a time (more as you scroll); counts and peso
 * totals come from the server; the CSV fetches every row only when asked.
 */
export const useAdminPaymentsViewModel = () => {
  const { busy, run } = useAdminAction();
  const [params, setParams] = useSearchParams();
  const tab = (PAYMENT_TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'all') as PaymentTab;
  const setTab = (t: PaymentTab) => setParams(t === 'all' ? {} : { tab: t }, { replace: true });
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const list = useAdminList<AdminPayment>((cursor, signal) => fetchPaymentsPage(tab, q, cursor, signal), [tab, q]);
  const { data: summary, isLoading: countsLoading } = useAdminData<Summary>((signal) => fetchPaymentSummary(q, signal), EMPTY, [q]);
  const [exporting, setExporting] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [orNumber, setOrNumber] = useState('');

  /** Paid and no OR / invoice number yet: one can be recorded when the payer asks. */
  const canRecordOr = (p: AdminPayment) => p.status === 'PAID' && !p.orIssued;
  const counts = { or: summary.or.count, all: summary.all.count };
  const visible = list.items;
  const countVisible = summary[tab].count;
  const totalVisible = summary[tab].total;

  const selected = visible.find((p) => p.id === selectedId) ?? null;
  const open = (id: string) => {
    setSelectedId(id);
    setOrNumber('');
  };
  const close = () => setSelectedId(null);

  const issueOr = async () => {
    if (!selected) return;
    const ok = await run('or', () => issueOfficialReceipt(selected.id, orNumber), `OR ${orNumber.trim()} recorded.`);
    if (ok) close();
  };

  /** Every row of the open tab and search, fetched only when the button is pressed. */
  const exportCsv = async () => {
    setExporting(true);
    try {
      const rows = await fetchAllPayments(tab, q);
      downloadCsv(
        `pcci-payments-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Date and time', 'Receipt no.', 'Payer', 'Description', 'Method', 'Amount', 'Status', 'OR number', 'OR recorded at'],
        rows.map((p) => [
          p.createdAt ? formatDateTimeFull(p.createdAt) : p.date,
          p.receiptNo,
          `${p.payer.firstName} ${p.payer.lastName}`,
          p.description,
          paymentMethodLabel[p.method],
          p.total,
          p.status,
          p.orNumber ?? '',
          p.orIssuedAt ? formatDateTimeFull(p.orIssuedAt) : '',
        ]),
      );
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setExporting(false);
    }
  };

  return {
    isLoading: list.isLoading, more: list, tab, setTab, counts, countsLoading, query, setQuery, visible, countVisible, totalVisible, exporting,
    selected, open, close, orNumber, setOrNumber,
    issueOr, busy, exportCsv, canRecordOr,
  };
};

export type AdminPaymentsViewModel = ReturnType<typeof useAdminPaymentsViewModel>;
