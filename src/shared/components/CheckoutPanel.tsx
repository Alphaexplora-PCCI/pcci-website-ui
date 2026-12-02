import { Lock } from 'lucide-react';
import type { BankAccount, BillingField, LineItem, PaymentMethod } from '../models/types';
import type { CheckoutApi } from '../hooks/useCheckout';
import { PaymentPicker } from './PaymentPicker';
import { formatPesoStrict } from '../utils/format';

const BILLING_FIELDS: { name: BillingField; label: string; placeholder: string; half?: boolean }[] = [
  { name: 'businessName', label: 'Registered business name', placeholder: 'As shown on your DTI/SEC registration' },
  { name: 'businessAddress', label: 'Business address', placeholder: 'Street, barangay, city' },
  { name: 'tin', label: 'TIN', placeholder: '123-456-789-000', half: true },
];

export const OrderSummary = ({ items, title = 'Order summary' }: { items: LineItem[]; title?: string }) => {
  const total = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((i) => (
          <li key={i.label} className="flex justify-between gap-4">
            <span className="text-slate">
              {i.label} {i.quantity > 1 && <span>× {i.quantity}</span>}
            </span>
            <span className="font-medium text-ink">{formatPesoStrict(i.quantity * i.unitPrice)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between border-t border-line pt-3">
        <span className="text-sm font-semibold text-ink">Total due</span>
        <span className="text-lg font-extrabold text-navy-900">{formatPesoStrict(total)}</span>
      </div>
    </div>
  );
};

interface CheckoutPanelProps {
  checkout: CheckoutApi;
  items: LineItem[];
  methods: PaymentMethod[];
  bankAccount: BankAccount;
}

/** Order summary + Official Receipt details + payment method. */
export const CheckoutPanel = ({ checkout, items, methods, bankAccount }: CheckoutPanelProps) => (
  <div className="space-y-6">
    <OrderSummary items={items} />

    <div>
      <p className="text-sm font-semibold text-ink">Official Receipt details</p>
      <p className="mb-3 text-xs text-slate">Needed so the Treasurer can issue a BIR-compliant Official Receipt / Sales Invoice.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {BILLING_FIELDS.map((f) => {
          const err = checkout.billingErrors[f.name];
          return (
            <label key={f.name} className={f.half ? '' : 'sm:col-span-2'}>
              <span className="mb-1.5 block text-sm font-medium text-ink">
                {f.label} <span className="text-maroon-700">*</span>
              </span>
              <input
                value={checkout.billing[f.name]}
                onChange={(e) => checkout.setBillingField(f.name, e.target.value)}
                onBlur={() => checkout.blurBillingField(f.name)}
                placeholder={f.placeholder}
                aria-invalid={err ? true : undefined}
                inputMode={f.name === 'tin' ? 'numeric' : undefined}
                className="field-input"
              />
              {err && <span className="mt-1 block text-sm font-medium text-maroon-700">{err}</span>}
            </label>
          );
        })}
      </div>
    </div>

    <PaymentPicker
      methods={methods}
      selected={checkout.method}
      onSelect={checkout.setMethod}
      bankAccount={bankAccount}
      proof={checkout.proof}
      proofError={checkout.proofError}
      onProof={checkout.setProof}
      disabled={checkout.isProcessing}
    />

    <p className="flex items-start gap-2 text-xs text-slate">
      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      Demo mode — no payment is processed yet. Live payments will go through a secure hosted checkout (PayMongo, Xendit or Dragonpay).
    </p>
  </div>
);
