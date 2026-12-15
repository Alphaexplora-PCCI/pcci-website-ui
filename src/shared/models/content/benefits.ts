/**
 * Core services & member benefits of PCCI New Marikina. Shown on the
 * Members directory, Affiliates & partners and the Join page.
 */
export type BenefitIcon = 'network' | 'seminar' | 'consult' | 'government' | 'office' | 'national';

export interface Benefit {
  id: string;
  icon: BenefitIcon;
  title: string;
  body: string;
}

export const MEMBER_BENEFITS: Benefit[] = [
  {
    id: 'networking',
    icon: 'network',
    title: 'Networking & market linkages',
    body: 'General Membership Meetings, casual mixers like Kape, Kain & Usapang Negosyo, business matching, trade and investment missions, and a place in the member directory and online product showcases.',
  },
  {
    id: 'seminars',
    icon: 'seminar',
    title: 'Seminars & capability building',
    body: 'Regular workshops and forums on practical topics: BIR tax updates and tax mapping (with BIR RDO 45), DOLE labor and occupational safety rules, AI for entrepreneurs, branding and marketing, and business security.',
  },
  {
    id: 'consultancy',
    icon: 'consult',
    title: 'Business & financial consultancy',
    body: 'Guidance on tax and labor compliance, business plans, bank loans and credit, technical and management support, and matching with investors or joint-venture partners.',
  },
  {
    id: 'government',
    icon: 'government',
    title: 'Government & agency linkages',
    body: 'A bridge to government programs, like the DOST-NCR partnership for SETUP technology-upgrading grants, and work with the Marikina City Government and local industry groups.',
  },
  {
    id: 'office',
    icon: 'office',
    title: 'Secretariat & office support',
    body: 'Use of the chamber’s office for business meetings, basic office and internet facilities, and online business advice.',
  },
  {
    id: 'national',
    icon: 'national',
    title: 'National PCCI trade services',
    body: 'Through the Philippine Chamber of Commerce and Industry: Certificates of Origin, ATA Carnets and APEC Business Travel Cards.',
  },
];
