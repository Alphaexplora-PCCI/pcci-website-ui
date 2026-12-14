import { CreditCard, Landmark, QrCode as QrIcon, Smartphone, Wallet } from 'lucide-react';
import type { OnlinePaymentMethodId, PaymentMethod } from '../models/types';

const ICONS: Record<OnlinePaymentMethodId, typeof Wallet> = {
  gcash: Smartphone,
  maya: Wallet,
  qrph: QrIcon,
  card: CreditCard,
  bank: Landmark,
};

interface PaymentPickerProps {
  methods: PaymentMethod[];
  selected: OnlinePaymentMethodId;
  onSelect: (id: OnlinePaymentMethodId) => void;
  disabled?: boolean;
}

/** The online payment methods (all paid through the payment gateway, PayMongo). */
export const PaymentPicker = ({ methods, selected, onSelect, disabled }: PaymentPickerProps) => (
  <fieldset disabled={disabled}>
    <legend className="mb-3 text-sm font-semibold text-ink">Payment method</legend>
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {methods.map((m) => {
        const Icon = ICONS[m.id];
        const active = m.id === selected;
        return (
          <label
            key={m.id}
            className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3.5 transition-colors ${
              active ? 'border-royal-600 bg-royal-50 ring-1 ring-royal-600' : 'border-line bg-white hover:border-slate/40'
            }`}
          >
            <input type="radio" name="payment-method" value={m.id} checked={active} onChange={() => onSelect(m.id)} className="h-4 w-4 accent-royal-600" />
            <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-royal-600' : 'text-slate'}`} />
            <span>
              <span className="block text-sm font-semibold text-ink">{m.label}</span>
              <span className="block text-xs text-slate">{m.note}</span>
            </span>
          </label>
        );
      })}
    </div>
  </fieldset>
);
