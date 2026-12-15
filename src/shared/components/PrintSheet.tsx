import { Printer } from 'lucide-react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Modal } from './Modal';
import { CTAButton } from './CTAButton';

interface PrintSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * Shows a document (receipt, certificate, ID, e-ticket) with a
 * "Print / Save as PDF" action. A second copy is placed straight in <body>
 * (hidden on screen) and is the only thing printed, so the dialog's scroll
 * area can't cut the document off or push it onto extra pages.
 */
export const PrintSheet = ({ open, onClose, title, children }: PrintSheetProps) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    size="xl"
    footer={
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <CTAButton tone="outline" onClick={onClose} icon={false}>
          Close
        </CTAButton>
        <CTAButton tone="navy" onClick={() => window.print()} icon={<Printer className="h-4 w-4" />}>
          Print / Save as PDF
        </CTAButton>
      </div>
    }
  >
    <div className="print-area">{children}</div>
    {open && createPortal(<div className="print-portal">{children}</div>, document.body)}
  </Modal>
);
