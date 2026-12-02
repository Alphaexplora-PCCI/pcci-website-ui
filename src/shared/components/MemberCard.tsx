import { BadgePercent, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import type { Member } from '../models/types';
import { MemberLogo } from './MemberLogo';

/** Member business card — used on Home (featured) and the directory grid. */
export const MemberCard = ({ member }: { member: Member }) => (
  <Link
    to={`/members/${member.slug}`}
    className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-royal-600/30 hover:shadow-[0_18px_40px_-24px_rgba(11,22,64,0.45)]"
  >
    <div className="flex items-center gap-4">
      <MemberLogo member={member} size={52} />
      <div className="min-w-0">
        <h3 className="truncate font-bold text-navy-900">{member.businessName}</h3>
        <p className="truncate text-sm text-slate">{member.industry}</p>
      </div>
    </div>
    <p className="mt-4 flex-1 text-[15px] text-slate">{member.tagline}</p>
    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
      <span className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 font-semibold text-slate">
        <MapPin className="h-3 w-3" /> {member.barangay}
      </span>
      <span className="rounded-full bg-surface px-2.5 py-1 font-semibold text-slate">{member.businessType}</span>
      {member.perk && (
        <span className="flex items-center gap-1 rounded-full bg-gold-50 px-2.5 py-1 font-semibold text-gold-500 ring-1 ring-gold-100">
          <BadgePercent className="h-3 w-3" /> Member perk
        </span>
      )}
    </div>
  </Link>
);
