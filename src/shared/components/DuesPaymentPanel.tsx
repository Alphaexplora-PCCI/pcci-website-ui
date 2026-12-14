import { useState } from 'react';
import { CheckCircle2, Loader2, Receipt } from 'lucide-react';
import type { DuesPaymentApi } from '../hooks/useDuesPayment';
import { CheckoutPanel } from './CheckoutPanel';
import { CTAButton } from './CTAButton';
import { ReceiptSheet } from './ReceiptSheet';
import { formatPesoStrict } from '../utils/format';

/** Checkout for membership dues (new member payment link or renewal). */
export const DuesPaymentPanel = ({ dues, doneAction }: { dues: DuesPaymentApi; doneAction?: React.ReactNode }) => {
  const [showReceipt, setShowReceipt] = useState(false);
  const total = dues.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  if (dues.result) {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-9 w-9 shrink-0 text-green-700" />
          <div>
            <p className="text-xl font-bold text-navy-900">Payment received. Thank you!</p>
            <p className="text-[15px] text-slate">{dues.isRenewal ? 'Your membership has been renewed.' : 'Your membership is now active. Welcome to the chamber!'}</p>
          </div>
        </div>
        <p className="text-sm text-slate">Receipt no. <span className="font-semibold text-ink">{dues.result.receiptNo}</span></p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <CTAButton tone="outline" onClick={() => setShowReceipt(true)} icon={<Receipt className="h-4 w-4" />}>Acknowledgement Receipt</CTAButton>
          {doneAction}
        </div>
        <ReceiptSheet payment={dues.result} open={showReceipt} onClose={() => setShowReceipt(false)} />
      </div>
    );
  }

  return (
    <div>
      {dues.needsPassword && (
        <fieldset className="mb-7">
          <legend className="text-base font-bold text-navy-900">Choose your Member Portal password</legend>
          <p className="mb-3 mt-1 text-xs text-slate">You’ll log in with your email and this password to see your membership, tickets and receipts.</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-sm font-medium text-ink">Password <span className="text-maroon-700">*</span></span>
              <input type="password" autoComplete="new-password" value={dues.password} onChange={(e) => dues.setPassword(e.target.value)} className="field-input" aria-invalid={dues.passwordError ? true : undefined} />
            </label>
            <label>
              <span className="mb-1.5 block text-sm font-medium text-ink">Type it again <span className="text-maroon-700">*</span></span>
              <input type="password" autoComplete="new-password" value={dues.confirm} onChange={(e) => dues.setConfirm(e.target.value)} className="field-input" aria-invalid={dues.passwordError ? true : undefined} />
            </label>
          </div>
          {dues.passwordError ? (
            <p className="mt-1 text-sm font-medium text-maroon-700" role="alert">{dues.passwordError}</p>
          ) : (
            <p className="mt-1 text-xs text-slate">At least 8 characters.</p>
          )}
        </fieldset>
      )}
      <CheckoutPanel checkout={dues.checkout} items={dues.items} methods={dues.methods} />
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
          {dues.checkout.isProcessing ? 'Processing…' : `Pay ${formatPesoStrict(total)}`}
        </CTAButton>
      </div>
    </div>
  );
};
