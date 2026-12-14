import { useState } from 'react';
import { approveApplication, fetchApplication, getDocumentUrl, rejectApplication } from '../../../shared/models/adminService';
import { fetchMembershipTiers, getRequiredDocuments } from '../../../shared/models/apiService';
import type { MembershipApplication, MembershipTier } from '../../../shared/models/types';
import { openInNewTab } from '../../../shared/utils/openInNewTab';
import { notify, useAdminAction, useAdminData } from './adminStore';

/** ViewModel for one application: details, documents, approve / decline. */
export const useApplicationReviewViewModel = (id: string) => {
  const { data: app, isLoading } = useAdminData<MembershipApplication | null>(() => fetchApplication(id).catch(() => null), null, [id]);
  const { data: tiers } = useAdminData<MembershipTier[]>(fetchMembershipTiers, []);
  const { busy, run } = useAdminAction();
  const [decision, setDecision] = useState<'approve' | 'decline'>('approve');
  const [note, setNote] = useState('');
  const [paymentLink, setPaymentLink] = useState<string | null>(null);

  const tier = app ? (tiers.find((t) => t.id === app.tierId) ?? null) : null;
  const documents = getRequiredDocuments().map((d) => ({ ...d, file: app?.documents.find((x) => x.id === d.id) ?? null }));
  const missingDocs = documents.filter((d) => !d.file).length;
  const canDecide = app?.status === 'PENDING_REVIEW' && !paymentLink;

  const submit = async () => {
    if (!app) return;
    if (decision === 'approve') {
      let link: string | null = null;
      const ok = await run('decide', async () => {
        link = (await approveApplication(app.id, note)).paymentLink;
      }, `${app.businessName} approved. Payment link sent.`);
      if (ok) setPaymentLink(link);
    } else {
      await run('decide', () => rejectApplication(app.id, note), `${app.businessName} was notified.`);
    }
  };

  /** Open an uploaded document (short-lived link from the API). */
  const openDocument = (documentId: string | undefined) => {
    if (!app || !documentId) return;
    openInNewTab(() => getDocumentUrl(app.id, documentId)).catch((e: Error) => notify(e.message, 'error'));
  };

  const fullLink = paymentLink ? `${window.location.origin}${paymentLink}` : null;
  const copyLink = () => fullLink && void navigator.clipboard?.writeText(fullLink);

  return { isLoading, app, tier, documents, missingDocs, canDecide, decision, setDecision, note, setNote, submit, busy, paymentLink: fullLink, copyLink, openDocument };
};
