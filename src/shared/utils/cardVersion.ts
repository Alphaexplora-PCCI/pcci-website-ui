/**
 * The version in a member's share-card picture name (/og/members/:slug.:version.png).
 * It changes whenever something drawn on the card changes, so Messenger,
 * Viber, Facebook and browsers fetch the new picture instead of an old copy.
 *
 * Keep in step with api/member-page.ts (same rule, same CARD_DESIGN).
 */
import type { Member } from '../models/types';

/** Raise when the card's design changes (also in api/member-page.ts and the API's CARD_VERSION). */
export const CARD_DESIGN = 2;

type CardFields = Pick<Member, 'businessName' | 'tagline' | 'logoUrl' | 'perk' | 'industry' | 'barangay' | 'businessType' | 'memberSince'> & {
  industryOther?: string | null;
};

/** djb2: a tiny, stable string hash (not for security). */
const hash = (text: string) => {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};

export const cardVersion = (m: CardFields) =>
  `${CARD_DESIGN}-${hash([m.businessName, m.tagline, m.logoUrl, m.perk, m.industry, m.industryOther, m.barangay, m.businessType, m.memberSince].map((v) => v ?? '').join('|'))}`;
