import { Printer } from 'lucide-react';
import type { ReactNode } from 'react';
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
 * "Print / Save as PDF" action. Only `.print-area` is printed.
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
  </Modal>
);
