import { useState } from 'react';
import type { Member } from '../models/types';
import { initials } from '../utils/format';

/** Monogram colours rotate by name so a directory doesn't look uniform. */
const TONES = ['bg-night text-gold-400', 'bg-cobalt text-white', 'bg-jade text-night', 'bg-gold-400 text-night'];
const toneFor = (name: string) => TONES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length];

/**
 * Company logo, or a monogram until the member uploads one. If the logo
 * can't be loaded (a bad or unreachable link, a slow network), the monogram
 * shows instead of a broken picture.
 */
export const MemberLogo = ({ member, size = 48, className = '' }: { member: Pick<Member, 'businessName' | 'logoUrl'>; size?: number; className?: string }) => {
  const [failed, setFailed] = useState<string | null>(null);
  const logo = member.logoUrl && failed !== member.logoUrl ? member.logoUrl : null;
  return logo ? (
    <img
      src={logo}
      alt={`${member.businessName} logo`}
      style={{ width: size, height: size }}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(logo)}
      className={`shrink-0 rounded-xl bg-white object-contain ring-1 ring-line ${className}`}
    />
  ) : (
    <span
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      className={`grid shrink-0 place-items-center rounded-xl font-display font-extrabold ${toneFor(member.businessName)} ${className}`}
      aria-hidden
    >
      {initials(member.businessName)}
    </span>
  );
};
