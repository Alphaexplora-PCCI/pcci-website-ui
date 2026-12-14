import type { PaymentRecord } from '../models/types';
import { PrintSheet } from './PrintSheet';
import { AcknowledgementReceipt } from './AcknowledgementReceipt';

interface ReceiptSheetProps {
  payment: PaymentRecord | null;
  open: boolean;
  onClose: () => void;
}

/** The Acknowledgement Receipt in a print sheet (Close, Print / Save as PDF). */
export const ReceiptSheet = ({ payment, open, onClose }: ReceiptSheetProps) => (
  <PrintSheet open={open} onClose={onClose} title="Acknowledgement Receipt">
    {payment && <AcknowledgementReceipt payment={payment} />}
  </PrintSheet>
);
