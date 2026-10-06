import { CreditCard, Landmark, Lock, Smartphone, Wallet } from 'lucide-react';
import type { PaymentMethod, PaymentMethodId } from '../models/types';
import { formatPeso } from '../utils/format';

const ICONS: Record<PaymentMethodId, typeof Wallet> = {
  gcash: Smartphone,
  maya: Wallet,
  card: CreditCard,
  bank: Landmark,
};

interface PaymentPickerProps {
  methods: PaymentMethod[];
  selected: PaymentMethodId;
  onSelect: (id: PaymentMethodId) => void;
  amount: number;
  amountLabel: string;
  amountNote?: string;
  disabled?: boolean;
}

/** Order summary + payment method selector (gateway is stubbed in the Model). */
export const PaymentPicker = ({ methods, selected, onSelect, amount, amountLabel, amountNote, disabled }: PaymentPickerProps) => (
  <div>
    <div className="mb-6 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink">{amountLabel}</p>
          {amountNote && <p className="mt-1 text-xs text-slate">{amountNote}</p>}
        </div>
        <p className="text-2xl font-extrabold text-navy-900">{formatPeso(amount)}</p>
      </div>
      <div className="mt-4 flex justify-between border-t border-line pt-3 text-sm">
        <span className="text-slate">Total due</span>
        <span className="font-bold text-navy-900">{formatPeso(amount)}</span>
      </div>
    </div>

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
              <Icon className={`h-5 w-5 ${active ? 'text-royal-600' : 'text-slate'}`} />
              <span>
                <span className="block text-sm font-semibold text-ink">{m.label}</span>
                <span className="block text-xs text-slate">{m.note}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
    <p className="mt-4 flex items-center gap-2 text-xs text-slate">
      <Lock className="h-3.5 w-3.5" /> Demo mode — no payment is processed yet. Live payments will use a secure hosted checkout.
    </p>
  </div>
);
