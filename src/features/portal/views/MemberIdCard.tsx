import type { MemberAccount, MembershipTier } from '../../../shared/models/types';
import { Seal } from '../../../shared/components/Seal';
import { QrCode } from '../../../shared/components/QrCode';
import { formatDate } from '../../../shared/utils/format';

/** Digital member ID card (front), with a QR for verification. */
export const MemberIdCard = ({ account, tier }: { account: MemberAccount; tier: MembershipTier | null }) => (
  <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl bg-navy-900 text-white shadow-xl">
    <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
      <span className="rounded-full bg-white p-0.5"><Seal size={40} /></span>
      <div className="leading-tight">
        <p className="text-sm font-bold">PCCI New Marikina</p>
        <p className="text-[11px] text-white/60">Philippine Chamber of Commerce & Industry</p>
      </div>
      <span className="ml-auto rounded-md bg-gold-400 px-2 py-1 text-[10px] font-bold tracking-wide text-navy-900 uppercase">Member</span>
    </div>
    <div className="flex gap-4 px-5 py-5">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] tracking-wide text-white/50 uppercase">Name</p>
        <p className="truncate text-lg font-bold">{account.person.firstName} {account.person.lastName}</p>
        <p className="mt-3 text-[11px] tracking-wide text-white/50 uppercase">Business</p>
        <p className="truncate font-semibold">{account.businessName}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div><p className="text-[11px] tracking-wide text-white/50 uppercase">Member ID</p><p className="font-semibold">{account.memberId}</p></div>
          <div><p className="text-[11px] tracking-wide text-white/50 uppercase">Valid until</p><p className="font-semibold">{formatDate(account.expiresOn)}</p></div>
        </div>
        <p className="mt-2 text-xs text-gold-400">{tier?.name}</p>
      </div>
      <div className="shrink-0 rounded-lg bg-white p-1.5">
        <QrCode value={JSON.stringify({ m: account.memberId })} size={92} label="Member ID QR code" />
      </div>
    </div>
  </div>
);
