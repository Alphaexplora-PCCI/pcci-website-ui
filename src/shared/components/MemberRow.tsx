import type { Member } from '../models/types';
import { industryLabel } from '../utils/format';
import { LedgerItem } from './Ledger';
import { PlaceholderBadge } from './PlaceholderBadge';

/** A member business as a ledger row, used on Home, the directory and member profiles. */
export const MemberRow = ({ member: m, index, delay }: { member: Member; index: number; delay?: number }) => (
  <LedgerItem index={index} to={`/members/${m.slug}`} title={m.businessName} delay={delay}>
    <p>{m.tagline}</p>
    <p className="mt-1.5 text-sm text-ink transition-colors group-hover:text-white/90">
      {industryLabel(m)} · {m.barangay} · {m.businessType}
      {m.perk && <span className="font-semibold text-gold-500 group-hover:text-gold-400"> · Member perk</span>}
      {m.isPlaceholder && <PlaceholderBadge className="ml-2 align-middle text-slate group-hover:text-white/70" />}
    </p>
  </LedgerItem>
);
