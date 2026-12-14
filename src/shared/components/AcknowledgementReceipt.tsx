import type { PaymentRecord } from '../models/types';
import { formatDate, formatPesoStrict, paymentMethodLabel, paymentStatusLabel } from '../utils/format';
import { Seal } from './Seal';
import { getOrContact, getSiteConfig } from '../models/apiService';

/**
 * Acknowledgement Receipt: the system's record that a payment was received.
 * Not a BIR Official Receipt or Sales/Service Invoice; for one, the payer
 * visits the main office or messages the chamber (see the note at the end).
 */
export const AcknowledgementReceipt = ({ payment }: { payment: PaymentRecord }) => {
  const site = getSiteConfig();
  // Only older records carry invoice details (the website no longer collects them).
  const invoice = payment.invoiceRequested ?? Boolean(payment.billing.businessName || payment.billing.tin);
  return (
    <article className="mx-auto max-w-2xl rounded-xl border border-line bg-white p-6 text-sm text-ink sm:p-8">
      <header className="flex items-start justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3">
          <Seal size={52} />
          <div>
            <p className="font-bold text-navy-900">{site.legalName}</p>
            <p className="text-xs text-slate">{site.address}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold tracking-wide text-slate uppercase">Acknowledgement Receipt</p>
          <p className="font-bold text-navy-900">{payment.receiptNo}</p>
          <p className="text-xs text-slate">{formatDate(payment.date)}</p>
          {payment.orNumber && (
            <p className="mt-1 text-xs font-semibold text-navy-900">OR / Invoice no. {payment.orNumber}</p>
          )}
        </div>
      </header>

      <div className="grid gap-5 py-5 sm:grid-cols-2">
        {invoice && (
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate uppercase">Invoice to</p>
            <p className="mt-1 font-semibold">{payment.billing.businessName}</p>
            <p className="text-slate">{payment.billing.businessAddress}</p>
            {/* Masked by the API (XXX-XXX-000-000). */}
            <p className="text-slate">TIN {payment.billing.tin}</p>
          </div>
        )}
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate uppercase">Contact person</p>
          <p className="mt-1 font-semibold">
            {payment.payer.firstName} {payment.payer.lastName}
          </p>
          <p className="text-slate">{payment.payer.email}</p>
          <p className="text-slate">{payment.payer.contactNumber}</p>
        </div>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="border-y border-line text-xs tracking-wide text-slate uppercase">
            <th className="py-2 font-semibold">Description</th>
            <th className="py-2 text-right font-semibold">Qty</th>
            <th className="py-2 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {payment.items.map((i) => (
            <tr key={i.label} className="border-b border-line">
              <td className="py-2.5">{i.label}</td>
              <td className="py-2.5 text-right">{i.quantity}</td>
              <td className="py-2.5 text-right">{formatPesoStrict(i.quantity * i.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2} className="pt-3 text-right font-semibold">Total</td>
            <td className="pt-3 text-right text-lg font-extrabold text-navy-900">{formatPesoStrict(payment.total)}</td>
          </tr>
        </tfoot>
      </table>

      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-lg bg-surface p-4">
        <div><dt className="text-xs text-slate">Payment method</dt><dd className="font-semibold">{paymentMethodLabel[payment.method]}</dd></div>
        <div><dt className="text-xs text-slate">Status</dt><dd className="font-semibold">{paymentStatusLabel[payment.status]}</dd></div>
      </dl>
      {payment.orNumber && (
        <dl className="mt-3 rounded-lg border border-line p-4">
          <dt className="text-xs text-slate">OR / Invoice no.</dt>
          <dd className="font-semibold">{payment.orNumber}</dd>
        </dl>
      )}
      <p className="mt-5 text-xs leading-relaxed text-slate">
        This is a system-generated Acknowledgement Receipt of your payment. It is not a BIR Official Receipt or Sales/Service Invoice.
        {!payment.orIssued && (
          <>
            {' '}
            If you want to have an OR, please go to the main office or message us at <span className="font-semibold text-ink">{getOrContact()}</span>.
          </>
        )}
      </p>
    </article>
  );
};
