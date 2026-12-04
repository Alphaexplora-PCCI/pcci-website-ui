import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchAllPayments, issueOfficialReceipt, rejectPayment, verifyPayment } from '../../../shared/models/adminService';
import type { AdminPayment } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { paymentMethodLabel } from '../../../shared/utils/format';
import { useAdminAction, useAdminData } from './adminStore';

export type PaymentTab = 'verify' | 'or' | 'all';
export const PAYMENT_TABS: { id: PaymentTab; label: string }[] = [
  { id: 'verify', label: 'Deposits to verify' },
  { id: 'or', label: 'OR to issue' },
  { id: 'all', label: 'All payments' },
];

/** ViewModel for Admin › Payments & ORs: verify manual deposits, record Official Receipts. */
export const useAdminPaymentsViewModel = () => {
  const { data: payments, isLoading } = useAdminData<AdminPayment[]>(fetchAllPayments, []);
  const { busy, run } = useAdminAction();
  const [params, setParams] = useSearchParams();
  const tab = (PAYMENT_TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'verify') as PaymentTab;
  const setTab = (t: PaymentTab) => setParams(t === 'verify' ? {} : { tab: t }, { replace: true });
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [orNumber, setOrNumber] = useState('');

  const isToVerify = (p: AdminPayment) => p.status === 'PENDING_VERIFICATION';
  const isOrDue = (p: AdminPayment) => p.status === 'PAID' && !p.orIssued;
  const counts = useMemo(() => ({ verify: payments.filter(isToVerify).length, or: payments.filter(isOrDue).length, all: payments.length }), [payments]);

  const q = query.trim().toLowerCase();
  const visible = payments.filter(
    (p) =>
      (tab === 'all' || (tab === 'verify' ? isToVerify(p) : isOrDue(p))) &&
      (!q || `${p.payer.firstName} ${p.payer.lastName} ${p.billing.businessName} ${p.description} ${p.receiptNo} ${p.orNumber ?? ''}`.toLowerCase().includes(q)),
  );
  const totalVisible = visible.reduce((s, p) => s + p.total, 0);

  const selected = payments.find((p) => p.id === selectedId) ?? null;
  const open = (id: string) => {
    setSelectedId(id);
    setReason('');
    setRejecting(false);
    setOrNumber('');
  };
  const close = () => setSelectedId(null);

  const verify = (id: string) => run(`verify-${id}`, () => verifyPayment(id), 'Deposit verified. The payer has been notified.');
  const reject = async () => {
    if (!selected) return;
    const ok = await run('reject', () => rejectPayment(selected.id, reason), 'Payer notified that the deposit could not be matched.');
    if (ok) close();
  };
  const issueOr = async () => {
    if (!selected) return;
    const ok = await run('or', () => issueOfficialReceipt(selected.id, orNumber), `OR ${orNumber.trim()} recorded.`);
    if (ok) close();
  };

  const exportCsv = () =>
    downloadCsv(
      `pcci-payments-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Receipt no.', 'Payer', 'Business name (OR)', 'TIN', 'Description', 'Method', 'Amount', 'Status', 'OR number'],
      visible.map((p) => [p.date, p.receiptNo, `${p.payer.firstName} ${p.payer.lastName}`, p.billing.businessName, p.billing.tin, p.description, paymentMethodLabel[p.method], p.total, p.status, p.orNumber ?? '']),
    );

  return {
    isLoading, tab, setTab, counts, query, setQuery, visible, totalVisible,
    selected, open, close, reason, setReason, rejecting, setRejecting, orNumber, setOrNumber,
    verify, reject, issueOr, busy, exportCsv, isToVerify, isOrDue,
  };
};

export type AdminPaymentsViewModel = ReturnType<typeof useAdminPaymentsViewModel>;
