import { Building, CreditCard, Landmark, QrCode as QrIcon, Smartphone, Wallet } from 'lucide-react';
import type { BankAccount, PaymentMethod, PaymentMethodId } from '../models/types';
import { FileDropField } from './FileDropField';

const ICONS: Record<PaymentMethodId, typeof Wallet> = {
  gcash: Smartphone,
  maya: Wallet,
  qrph: QrIcon,
  card: CreditCard,
  bank: Landmark,
  manual: Building,
};

interface PaymentPickerProps {
  methods: PaymentMethod[];
  selected: PaymentMethodId;
  onSelect: (id: PaymentMethodId) => void;
  bankAccount: BankAccount;
  proof: File | null;
  proofError: string | null;
  onProof: (f: File | null) => void;
  disabled?: boolean;
}

/** Online gateway methods + manual bank deposit (with proof-of-payment upload). */
export const PaymentPicker = ({ methods, selected, onSelect, bankAccount, proof, proofError, onProof, disabled }: PaymentPickerProps) => (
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
            } ${m.group === 'manual' ? 'sm:col-span-2' : ''}`}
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

    {selected === 'manual' && (
      <div className="mt-4 space-y-4 rounded-xl border border-line bg-surface p-4">
        <div>
          <p className="text-sm font-semibold text-ink">Deposit to the chamber’s account</p>
          <dl className="mt-2 grid gap-1 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-slate">Bank</dt><dd className="text-right font-medium text-ink">{bankAccount.bank}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-slate">Account name</dt><dd className="text-right font-medium text-ink">{bankAccount.accountName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-slate">Account no.</dt><dd className="text-right font-medium text-ink">{bankAccount.accountNumber}</dd></div>
          </dl>
          <p className="mt-2 text-xs text-slate">Your transaction will be marked “Pending verification” until the Treasurer confirms the deposit.</p>
        </div>
        <FileDropField label="Proof of payment" hint="Deposit slip, transfer screenshot or photo of the check" file={proof} error={proofError} onChange={onProof} />
      </div>
    )}
  </fieldset>
);
