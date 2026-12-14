import { Modal } from './Modal';
import { LegalDocumentBody } from './LegalDocumentBody';
import { getPrivacyPolicy } from '../models/apiService';
import { formatDate } from '../utils/format';

/**
 * The full Privacy Policy in a dialog (from checkout), so the visitor
 * doesn't lose the form. The same text is at /privacy.
 */
export const PrivacyPolicyModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const doc = getPrivacyPolicy();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={doc.title}
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <a href="/privacy" target="_blank" rel="noopener" className="font-semibold text-royal-600 underline-offset-4 hover:underline">
            Open in a new tab
          </a>
          <button type="button" onClick={onClose} className="inline-flex h-10 items-center rounded-lg bg-navy-900 px-4 font-semibold text-white hover:bg-navy-800">
            Close
          </button>
        </div>
      }
    >
      <p className="mb-6 text-sm text-slate">
        {doc.intro} Last updated {formatDate(doc.updated)}.
      </p>
      <LegalDocumentBody doc={doc} headingLevel="h3" />
    </Modal>
  );
};
