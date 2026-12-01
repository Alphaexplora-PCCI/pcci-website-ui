import type { MemberAccount, MembershipTier } from '../../../shared/models/types';
import { Seal } from '../../../shared/components/Seal';
import { getSiteConfig } from '../../../shared/models/apiService';
import { formatDate } from '../../../shared/utils/format';

/** Printable Certificate of Membership. */
export const MembershipCertificate = ({ account, tier }: { account: MemberAccount; tier: MembershipTier | null }) => {
  const site = getSiteConfig();
  return (
    <div className="mx-auto max-w-3xl border-[10px] border-double border-navy-900 bg-white p-8 text-center sm:p-12">
      <Seal size={88} className="mx-auto" />
      <p className="mt-4 text-sm font-semibold tracking-[0.2em] text-slate uppercase">{site.legalName}</p>
      <h2 className="mt-6 text-3xl font-extrabold text-navy-900 sm:text-4xl">Certificate of Membership</h2>
      <p className="mt-6 text-slate">This is to certify that</p>
      <p className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl">{account.businessName}</p>
      <p className="mt-1 text-slate">represented by {account.person.firstName} {account.person.lastName}</p>
      <p className="mx-auto mt-6 max-w-xl text-slate">
        is a member in good standing of PCCI New Marikina under the <strong className="text-ink">{tier?.name}</strong> category, valid until{' '}
        <strong className="text-ink">{formatDate(account.expiresOn, { month: 'long', day: 'numeric', year: 'numeric' })}</strong>.
      </p>
      <div className="mt-10 grid grid-cols-2 gap-8 text-sm">
        <div><div className="mx-auto h-px w-40 bg-ink/30" /><p className="mt-2 font-semibold text-ink">President</p></div>
        <div><div className="mx-auto h-px w-40 bg-ink/30" /><p className="mt-2 font-semibold text-ink">Corporate Secretary</p></div>
      </div>
      <p className="mt-8 text-xs text-slate">Member ID {account.memberId} · Member since {account.memberSince}</p>
    </div>
  );
};
