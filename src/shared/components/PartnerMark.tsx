import type { Affiliate } from '../models/types';

/**
 * A partner institution's seal: its short name in a double ring (outer line,
 * inner line), as on the register.
 */
export const PartnerMark = ({ partner, size = 64 }: { partner: Pick<Affiliate, 'shortName' | 'name'>; size?: number }) => {
  const label = partner.shortName || partner.name;
  // Size the text so the longest word fits inside the inner ring without breaking.
  const longest = Math.max(...label.split(/\s+/).map((w) => w.length));
  const fontSize = Math.max(9, Math.min(size * 0.26, (size * 0.66) / (longest * 0.62)));
  return (
    <span style={{ width: size, height: size }} className="grid shrink-0 rounded-full bg-white p-[3px] ring-[1.5px] ring-night/75" aria-hidden>
      <span
        style={{ fontSize }}
        className="grid place-items-center rounded-full border border-night/30 p-1 text-center font-display leading-[1.05] font-extrabold text-cobalt-deep"
      >
        {label}
      </span>
    </span>
  );
};
