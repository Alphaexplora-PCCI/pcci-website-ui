import { getPrivacyPolicy, getSiteConfig, getTermsOfUse } from '../../../shared/models/apiService';
import { formatDate } from '../../../shared/utils/format';

export type LegalKind = 'privacy' | 'terms';

/** ViewModel for the Privacy Policy and Terms pages (fixed website text, no API calls). */
export const useLegalViewModel = (kind: LegalKind) => {
  const doc = kind === 'privacy' ? getPrivacyPolicy() : getTermsOfUse();
  const site = getSiteConfig();
  return {
    doc,
    updatedLabel: formatDate(doc.updated),
    toc: doc.sections.map((s) => ({ id: s.id, title: s.title })),
    other: kind === 'privacy' ? { to: '/terms', label: 'Terms and Conditions' } : { to: '/privacy', label: 'Privacy Policy' },
    email: site.email,
    /** Bracketed parts are still decisions for the chamber. */
    isDraft: doc.sections.some((s) => s.blocks.some((b) => JSON.stringify(b).includes('['))),
  };
};
