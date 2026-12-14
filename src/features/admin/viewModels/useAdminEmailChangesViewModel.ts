import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { approveEmailChange, fetchEmailChangesPage, rejectEmailChange } from '../../../shared/models/adminService';
import type { EmailChangeRequest, EmailChangeStatus } from '../../../shared/models/types';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useAdminAction, useAdminList } from './adminStore';

export const EMAIL_CHANGE_TABS: { id: EmailChangeStatus; label: string }[] = [
  { id: 'PENDING', label: 'To review' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'REJECTED', label: 'Rejected' },
];

/**
 * ViewModel for Admin › Email changes. A member's new login email takes
 * effect only after the Secretariat approves it here (so a hijacked
 * session can't quietly move the account to another address).
 */
export const useAdminEmailChangesViewModel = () => {
  const { busy, run } = useAdminAction();
  const [params, setParams] = useSearchParams();
  const raw = params.get('status') as EmailChangeStatus | null;
  const status: EmailChangeStatus = raw && EMAIL_CHANGE_TABS.some((t) => t.id === raw) ? raw : 'PENDING';
  const setStatus = (s: EmailChangeStatus) => setParams(s === 'PENDING' ? {} : { status: s }, { replace: true });
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const list = useAdminList<EmailChangeRequest>((cursor, signal) => fetchEmailChangesPage(status, q, cursor, signal), [status, q]);
  const counts = (list.meta?.counts ?? null) as Record<EmailChangeStatus, number> | null;

  const [toReject, setToReject] = useState<EmailChangeRequest | null>(null);
  const [reason, setReason] = useState('');
  const [toApprove, setToApprove] = useState<EmailChangeRequest | null>(null);

  const approve = async () => {
    if (!toApprove) return;
    if (await run(`approve-${toApprove.id}`, () => approveEmailChange(toApprove.id), `Approved. ${toApprove.account.name} now logs in with ${toApprove.newEmail}.`)) setToApprove(null);
  };
  const openReject = (r: EmailChangeRequest) => {
    setToReject(r);
    setReason('');
  };
  const reject = async () => {
    if (!toReject || reason.trim().length < 5) return;
    if (await run('reject', () => rejectEmailChange(toReject.id, reason), 'Request rejected. The member was emailed.')) setToReject(null);
  };

  return {
    status,
    setStatus,
    counts,
    query,
    setQuery,
    list,
    items: list.items,
    isLoading: list.isLoading,
    busy,
    toApprove,
    setToApprove,
    approve,
    toReject,
    setToReject,
    openReject,
    reason,
    setReason,
    reject,
  };
};
