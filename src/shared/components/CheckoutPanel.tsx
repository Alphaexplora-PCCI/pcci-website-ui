import { Lock } from 'lucide-react';
import type { LineItem, PaymentMethod } from '../models/types';
import type { CheckoutApi } from '../hooks/useCheckout';
import { PaymentPicker } from './PaymentPicker';
import { formatPesoStrict } from '../utils/format';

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
}

/** Order summary + payment method. (An OR is requested afterwards, from the Acknowledgement Receipt.) */
export const CheckoutPanel = ({ checkout, items, methods }: CheckoutPanelProps) => (
  <div className="space-y-6">
    <OrderSummary items={items} />

    <PaymentPicker methods={methods} selected={checkout.method} onSelect={checkout.setMethod} disabled={checkout.isProcessing} />

    <p className="flex items-start gap-2 text-xs text-slate">
      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      Test mode: online payments are recorded as paid but nothing is charged yet. Live payments will go through PayMongo’s secure checkout.
    </p>
  </div>
);
