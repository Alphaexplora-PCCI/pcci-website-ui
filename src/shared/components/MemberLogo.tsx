import type { Member } from '../models/types';
import { initials } from '../utils/format';

/** Company logo, or a monogram until the member uploads one. */
export const MemberLogo = ({ member, size = 48, className = '' }: { member: Pick<Member, 'businessName' | 'logoUrl'>; size?: number; className?: string }) =>
  member.logoUrl ? (
    <img src={member.logoUrl} alt={`${member.businessName} logo`} style={{ width: size, height: size }} className={`shrink-0 rounded-xl bg-white object-contain ring-1 ring-line ${className}`} />
  ) : (
    <span
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      className={`grid shrink-0 place-items-center rounded-xl bg-navy-900 font-bold text-gold-400 ${className}`}
      aria-hidden
    >
      {initials(member.businessName)}
    </span>
  );
