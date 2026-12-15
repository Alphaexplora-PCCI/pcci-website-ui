import type { PaymentRecord } from '../models/types';
import { formatDate, formatPesoStrict, paymentMethodLabel, paymentStatusLabel } from '../utils/format';
import { Seal } from './Seal';
import { getOrContact, getSiteConfig } from '../models/apiService';

const longDate = (ymd: string) => formatDate(ymd, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

/** When the payment was made: date and time (Manila) when recorded, else the date. */
const paidAt = (p: PaymentRecord) =>
  p.createdAt
    ? new Date(p.createdAt).toLocaleString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' })
    : longDate(p.date);

const cell = 'border border-line px-3 py-2';

/**
 * Acknowledgement Receipt: the system's record that a payment was received,
 * laid out like a billing statement (header, receipt band, received from,
 * items, payment ledger, note). Not a BIR Official Receipt or
 * Sales/Service Invoice; for one, the payer visits the main office or
 * messages the chamber (see the note at the end).
 */
export const AcknowledgementReceipt = ({ payment }: { payment: PaymentRecord }) => {
  const site = getSiteConfig();
  const paid = payment.status === 'PAID';
  const reference = (payment.context?.kind === 'event' && payment.context.registrationRef) || payment.receiptNo;
  return (
    <article className="mx-auto max-w-2xl bg-white p-6 text-[13px] text-ink [print-color-adjust:exact] sm:p-8">
      {/* Header: chamber on the left; status, legal name and address on the right */}
      <header className="flex items-start justify-between gap-6">
        <div className="flex items-center gap-3">
          <Seal size={56} />
          <p className="text-lg leading-tight font-extrabold text-navy-900">{site.shortName}</p>
        </div>
        <div className="max-w-[19rem] text-right">
          <p className={`text-4xl leading-none font-extrabold tracking-wide uppercase ${paid ? 'text-navy-900' : 'text-maroon-700'}`}>{paymentStatusLabel[payment.status]}</p>
          <p className="mt-3 font-semibold">{site.legalName}</p>
          <p className="text-slate">{site.address}</p>
        </div>
      </header>

      {/* Receipt band */}
      <div className="mt-6 bg-gold-50 px-4 py-3">
        <p className="text-base font-bold text-navy-900">Acknowledgement Receipt #{payment.receiptNo}</p>
        <p className="text-xs text-slate">Receipt Date: {longDate(payment.date)}</p>
        <p className="text-xs text-slate">Status: {paymentStatusLabel[payment.status]}</p>
        {payment.orNumber && <p className="text-xs text-slate">OR no.: {payment.orNumber}</p>}
      </div>

      {/* Received from */}
      <div className="mt-5">
        <p className="text-xs font-semibold">Received From</p>
        <p className="text-xs text-slate">
          {payment.payer.firstName} {payment.payer.lastName}
        </p>
        <p className="text-xs text-slate">{payment.payer.email}</p>
        {payment.payer.contactNumber && <p className="text-xs text-slate">{payment.payer.contactNumber}</p>}
      </div>

      <h2 className="mt-8 text-center text-xl font-extrabold tracking-wide text-navy-900 uppercase">Acknowledgement Receipt</h2>

      {/* Items */}
      <table className="mt-4 w-full border-collapse text-left">
        <thead>
          <tr className="bg-surface/60">
            <th className={`${cell} text-center font-semibold`}>Description</th>
            <th className={`${cell} w-32 text-right font-semibold`}>Total</th>
          </tr>
        </thead>
        <tbody>
          {payment.items.map((i) => (
            <tr key={i.label}>
              <td className={cell}>
                {i.label}
                {i.quantity > 1 && <span className="text-slate"> ({i.quantity} × {formatPesoStrict(i.unitPrice)})</span>}
              </td>
              <td className={`${cell} text-right font-semibold`}>{formatPesoStrict(i.quantity * i.unitPrice)}</td>
            </tr>
          ))}
          <tr>
            <td className={`${cell} text-right font-semibold`}>Subtotal</td>
            <td className={`${cell} text-right font-semibold`}>{formatPesoStrict(payment.total)}</td>
          </tr>
          <tr>
            <td className={`${cell} text-right font-semibold`}>Total</td>
            <td className={`${cell} text-right font-bold`}>{formatPesoStrict(payment.total)}</td>
          </tr>
        </tbody>
      </table>

      {/* Ledger: how it was paid */}
      <h3 className="mt-8 text-center text-base font-bold text-navy-900">Ledger</h3>
      <table className="mt-3 w-full border-collapse text-left">
        <thead>
          <tr className="bg-surface/60">
            <th className={`${cell} text-center font-semibold`}>Date</th>
            <th className={`${cell} text-center font-semibold`}>Payment method</th>
            <th className={`${cell} text-center font-semibold`}>Reference</th>
            <th className={`${cell} text-right font-semibold`}>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className={`${cell} text-center`}>{paidAt(payment)}</td>
            <td className={`${cell} text-center`}>{paymentMethodLabel[payment.method]}</td>
            <td className={`${cell} text-center`}>{reference}</td>
            <td className={`${cell} text-right`}>{formatPesoStrict(payment.total)}</td>
          </tr>
          <tr className="bg-surface/60">
            <td colSpan={3} className="px-3 py-1.5 text-right font-semibold">Balance</td>
            <td className="px-3 py-1.5 text-right font-semibold">{formatPesoStrict(paid ? 0 : payment.total)}</td>
          </tr>
        </tbody>
      </table>

      {/* Note */}
      <p className="mt-8 text-xs leading-relaxed text-slate">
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
