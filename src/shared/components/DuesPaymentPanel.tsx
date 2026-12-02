import { useState } from 'react';
import { CheckCircle2, Clock, Loader2, Receipt } from 'lucide-react';
import type { DuesPaymentApi } from '../hooks/useDuesPayment';
import { CheckoutPanel } from './CheckoutPanel';
import { CTAButton } from './CTAButton';
import { Notice } from './Notice';
import { PrintSheet } from './PrintSheet';
import { ProvisionalReceipt } from './ProvisionalReceipt';
import { formatPesoStrict } from '../utils/format';

/** Checkout for membership dues (new member payment link or renewal). */
export const DuesPaymentPanel = ({ dues, doneAction }: { dues: DuesPaymentApi; doneAction?: React.ReactNode }) => {
  const [showReceipt, setShowReceipt] = useState(false);
  const total = dues.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  if (dues.result) {
    const pending = dues.result.status === 'PENDING_VERIFICATION';
    return (
      <div className="space-y-5">
        {pending ? (
          <Notice tone="sample">
            <p className="flex items-center gap-2 font-semibold"><Clock className="h-4 w-4" /> Proof of payment received — pending verification</p>
            <p className="mt-1 text-slate">Your membership will be activated once the Treasurer verifies your deposit.</p>
          </Notice>
        ) : (
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-9 w-9 shrink-0 text-green-700" />
            <div>
              <p className="text-xl font-bold text-navy-900">Payment received — thank you!</p>
              <p className="text-[15px] text-slate">{dues.isRenewal ? 'Your membership has been renewed.' : 'Your membership is now active. Welcome to the chamber!'}</p>
            </div>
          </div>
        )}
        <p className="text-sm text-slate">Receipt no. <span className="font-semibold text-ink">{dues.result.receiptNo}</span></p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <CTAButton tone="outline" onClick={() => setShowReceipt(true)} icon={<Receipt className="h-4 w-4" />}>Provisional receipt</CTAButton>
          {doneAction}
        </div>
        <PrintSheet open={showReceipt} onClose={() => setShowReceipt(false)} title="Provisional receipt">
          <ProvisionalReceipt payment={dues.result} />
        </PrintSheet>
      </div>
    );
  }

  return (
    <div>
      <CheckoutPanel checkout={dues.checkout} items={dues.items} methods={dues.methods} bankAccount={dues.bankAccount} />
      {dues.tier?.isPlaceholderAmount && <p className="mt-3 text-xs text-slate">Dues shown are sample amounts pending Board approval.</p>}
      {dues.error && <p className="mt-4 text-sm font-semibold text-maroon-700">{dues.error}</p>}
      <div className="mt-6">
        <CTAButton
          tone="gold"
          size="lg"
          fullWidth
          onClick={() => void dues.pay()}
          disabled={dues.checkout.isProcessing}
          icon={dues.checkout.isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
        >
          {dues.checkout.isProcessing ? 'Processing…' : dues.checkout.method === 'manual' ? 'Submit proof of payment' : `Pay ${formatPesoStrict(total)}`}
        </CTAButton>
      </div>
    </div>
  );
};
