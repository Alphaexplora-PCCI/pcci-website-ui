/**
 * MODEL — mock data.
 *
 * Content marked `isPlaceholder: true` is SAMPLE data for layout only
 * (directories, upcoming events, officers). Replace via the Node.js API.
 * Content without that flag comes from the chamber's own published
 * materials (posters, seal) and is safe to show.
 */
import type {
  Affiliate,
  ChamberEvent,
  Member,
  MembershipPlan,
  Milestone,
  NavItem,
  Officer,
  PaymentMethod,
  Pillar,
  SealPart,
  SiteConfig,
  Supporter,
} from './types';

export const navItems: NavItem[] = [
  { label: 'About', path: '/about', hint: 'Who we are, since 2013' },
  { label: 'Members', path: '/members', hint: 'The business directory' },
  { label: 'Affiliates', path: '/affiliates', hint: 'Partners we work with' },
  { label: 'Events', path: '/events', hint: "What's on & how to register" },
];

export const siteConfig: SiteConfig = {
  shortName: 'PCCI New Marikina',
  legalName: 'Philippine Chamber of Commerce & Industry – New Marikina, Inc.',
  founded: 2013,
  tagline: 'Stronger businesses. A more progressive Marikina.',
  filipinoLine: 'Mas matatag na negosyo. Mas progresibong Marikina.',
  // TODO(chamber): confirm official contact details before launch.
  email: null,
  phone: null,
  address: null,
  facebookUrl: null,
  focusWords: ['Business', 'Community', 'Safety', 'Opportunity', 'A Better Marikina'],
};

export const pillars: Pillar[] = [
  {
    id: 'connect',
    index: '01',
    title: 'Connect',
    tagalog: 'Magkakilala',
    body: 'General membership meetings, leadership nights and business mixers that put owners, executives and professionals in the same room.',
    points: ['General Membership Meetings', 'Business Leadership Nights', 'Member-to-member referrals'],
  },
  {
    id: 'grow',
    index: '02',
    title: 'Grow',
    tagalog: 'Lumago',
    body: 'Seminars and clinics with partners such as DTI-NCRO on security, compliance and the practical skills growing businesses need.',
    points: ['Seminars with DTI-NCRO', 'Business safety briefings', 'Skills clinics for MSMEs'],
  },
  {
    id: 'advocate',
    index: '03',
    title: 'Advocate',
    tagalog: 'Isulong',
    body: 'A collective voice before the city and national agencies on the policies that affect how business is done in Marikina.',
    points: ['Policy dialogues', 'Peace & order coordination', 'Ease-of-doing-business feedback'],
  },
  {
    id: 'give',
    index: '04',
    title: 'Give back',
    tagalog: 'Magmalasakit',
    body: 'Community programmes with the Marikina City Police Station and partner organisations, because strong businesses need strong communities.',
    points: ['Community outreach programs', 'Partner-backed drives', 'Member volunteering'],
  },
];

export const sealParts: SealPart[] = [
  {
    id: 'pair',
    label: 'The Pair',
    title: 'A shoe and a heel',
    body: 'A men’s leather shoe beside a high heel — a tribute to Marikina’s shoemaking heritage and the men and women who carry it forward.',
    focus: { x: 50, y: 36, zoom: 1.7 },
  },
  {
    id: 'river',
    label: 'The River',
    title: 'The blue ribbon',
    body: 'The Marikina River runs through the seal the way it runs through the city — the lifeline businesses grew along.',
    focus: { x: 50, y: 56, zoom: 1.6 },
  },
  {
    id: 'gear',
    label: 'The Gear',
    title: 'Commerce and industry',
    body: 'Commerce and industry working together. Like a gear, the chamber moves when its members move together.',
    focus: { x: 51, y: 70, zoom: 2.1 },
  },
  {
    id: 'stars',
    label: 'The Stars',
    title: 'Two rows of stars',
    body: 'Stars flank the seal on both sides, representing a standard of excellence for members.',
    focus: { x: 13, y: 36, zoom: 2.4 },
  },
  {
    id: 'year',
    label: '2013',
    title: 'Where it started',
    body: 'The year PCCI New Marikina was founded, set at the centre of the gear.',
    focus: { x: 50, y: 76, zoom: 3 },
  },
];

export const milestones: Milestone[] = [
  {
    id: 'm-2013',
    when: '2013',
    title: 'The chapter is founded',
    body: 'PCCI New Marikina, Inc. is formed by local business owners as a chapter of the Philippine Chamber of Commerce & Industry.',
  },
  {
    id: 'm-outreach',
    when: 'Jun 27, 2026',
    title: 'Community outreach',
    body: 'Supporting the Marikina City Police Station’s Community Outreach Program at the Agora 2 Complex, Brgy. Sto. Niño.',
  },
  {
    id: 'm-seminar',
    when: 'Sep 28, 2026',
    title: 'Business security seminar',
    body: 'A free seminar with DTI-NCRO on business security, safety and peace & order, with PCol. Jenny Tecson, Chief of Police.',
  },
  {
    id: 'm-gmm',
    when: 'Recently',
    title: 'Business Leadership Night',
    body: 'A General Membership Meeting themed “Leading Beyond Challenges: Adapt, Evolve, Succeed”, backed by twelve partner brands.',
  },
];

// PLACEHOLDER — officers to be supplied by the chamber.
export const officers: Officer[] = [
  { id: 'o1', name: 'To be announced', role: 'President', isPlaceholder: true },
  { id: 'o2', name: 'To be announced', role: 'Vice President', isPlaceholder: true },
  { id: 'o3', name: 'To be announced', role: 'Corporate Secretary', isPlaceholder: true },
  { id: 'o4', name: 'To be announced', role: 'Treasurer', isPlaceholder: true },
  { id: 'o5', name: 'To be announced', role: 'Trustee', isPlaceholder: true },
  { id: 'o6', name: 'To be announced', role: 'Trustee', isPlaceholder: true },
];

// From the "Thank you for your support" Business Leadership Night posters.
export const supporters: Supporter[] = [
  { id: 's1', name: 'Tayawa Tolentino CPAs & Company', kind: 'Accounting' },
  { id: 's2', name: 'Sundays Café & Restaurant', kind: 'Food' },
  { id: 's3', name: 'Pan de Amerikana', kind: 'Bakery' },
  { id: 's4', name: 'Greenpro Air Conditioning Systems', kind: 'Industry' },
  { id: 's5', name: 'Our Lady of Perpetual Succor College', kind: 'Education' },
  { id: 's6', name: 'Nicholethes Fashion', kind: 'Fashion' },
  { id: 's7', name: 'Tropical Palm Herb Manufacturing', kind: 'Manufacturing' },
  { id: 's8', name: 'Security Bank', kind: 'Banking' },
  { id: 's9', name: 'Imprenta Republika', kind: 'Print' },
  { id: 's10', name: 'Adaptis by NTT DATA', kind: 'Technology' },
  { id: 's11', name: 'DNA Creamery', kind: 'Food' },
  { id: 's12', name: 'RCBC', kind: 'Banking' },
];

// PLACEHOLDER — sample listings for the directory layout only.
export const members: Member[] = [
  { id: 'mb1', businessName: 'Sapatero Atelier', category: 'Retail & Fashion', barangay: 'Concepcion Uno', memberSince: 2014, blurb: 'Made-to-measure leather shoes, lasted by hand.', isPlaceholder: true },
  { id: 'mb2', businessName: 'Riverbank Roasters', category: 'Food & Hospitality', barangay: 'Sto. Niño', memberSince: 2019, blurb: 'Small-batch coffee roasted beside the river.', isPlaceholder: true },
  { id: 'mb3', businessName: 'Gearline Fabrication Co.', category: 'Manufacturing', barangay: 'Industrial Valley', memberSince: 2013, blurb: 'Precision metal parts for local manufacturers.', isPlaceholder: true },
  { id: 'mb4', businessName: 'Tahi & Takong Footwear', category: 'Manufacturing', barangay: 'San Roque', memberSince: 2016, blurb: 'Heels and flats for boutique labels.', isPlaceholder: true },
  { id: 'mb5', businessName: 'Bayanihan Ledger Partners', category: 'Professional Services', barangay: 'Concepcion Dos', memberSince: 2015, blurb: 'Bookkeeping and tax compliance for MSMEs.', isPlaceholder: true },
  { id: 'mb6', businessName: 'Kalumpang Kitchen Co.', category: 'Food & Hospitality', barangay: 'Calumpang', memberSince: 2021, blurb: 'Catering for events of 20 to 500.', isPlaceholder: true },
  { id: 'mb7', businessName: 'Last & Sole Supply', category: 'Retail & Fashion', barangay: 'Malanday', memberSince: 2017, blurb: 'Shoemaking materials, lasts and tools.', isPlaceholder: true },
  { id: 'mb8', businessName: 'Riverside Learning Hub', category: 'Education', barangay: 'Marikina Heights', memberSince: 2020, blurb: 'Tutorials and short courses for working adults.', isPlaceholder: true },
  { id: 'mb9', businessName: 'Tañong Savers Cooperative', category: 'Finance', barangay: 'Tañong', memberSince: 2018, blurb: 'Member-owned savings and micro-loans.', isPlaceholder: true },
  { id: 'mb10', businessName: 'Pixel Sapatos Studio', category: 'Technology', barangay: 'Parang', memberSince: 2022, blurb: 'Websites and e-commerce for local brands.', isPlaceholder: true },
  { id: 'mb11', businessName: 'Malanday Metalcraft', category: 'Manufacturing', barangay: 'Malanday', memberSince: 2014, blurb: 'Gates, grills and custom steelwork.', isPlaceholder: true },
  { id: 'mb12', businessName: 'Tumana Textile House', category: 'Retail & Fashion', barangay: 'Tumana', memberSince: 2023, blurb: 'Uniforms and corporate apparel.', isPlaceholder: true },
];

// PLACEHOLDER — sample affiliates for layout only.
export const affiliates: Affiliate[] = [
  { id: 'af1', name: 'Regional Trade Office', type: 'Government', blurb: 'Seminars, MSME programs and trade support.', isPlaceholder: true },
  { id: 'af2', name: 'City Business Permits Office', type: 'Government', blurb: 'Coordination on permits and renewals.', isPlaceholder: true },
  { id: 'af3', name: 'Footwear Makers Guild', type: 'Industry Association', blurb: 'Keeping the Shoe Capital’s craft alive.', isPlaceholder: true },
  { id: 'af4', name: 'Metro Chamber Network', type: 'Industry Association', blurb: 'Sister chambers across the metro.', isPlaceholder: true },
  { id: 'af5', name: 'Partner College', type: 'Academe', blurb: 'Internships, research and talent pipelines.', isPlaceholder: true },
  { id: 'af6', name: 'Community Safety Council', type: 'Civic', blurb: 'Peace and order initiatives with businesses.', isPlaceholder: true },
  { id: 'af7', name: 'Partner Bank', type: 'Financial', blurb: 'MSME financing and payment solutions.', isPlaceholder: true },
  { id: 'af8', name: 'Youth Entrepreneurs Circle', type: 'Civic', blurb: 'Mentoring the next generation of owners.', isPlaceholder: true },
];

export const events: ChamberEvent[] = [
  // PLACEHOLDER upcoming events — replace with real schedule.
  {
    id: 'ev-gmm-q4',
    title: 'General Membership Meeting',
    subtitle: 'Year-end assembly & planning for 2027',
    status: 'upcoming',
    date: null,
    dateLabel: 'Nov 2026 · TBA',
    timeLabel: 'Time to be announced',
    venue: 'Venue to be announced',
    fee: 0,
    tags: ['Members', 'Assembly'],
    isPlaceholder: true,
  },
  {
    id: 'ev-xmas',
    title: 'Paskong Negosyo Fellowship',
    subtitle: 'Christmas mixer for members & guests',
    status: 'upcoming',
    date: null,
    dateLabel: 'Dec 2026 · TBA',
    timeLabel: 'Evening',
    venue: 'Venue to be announced',
    fee: 1500,
    tags: ['Networking', 'Fellowship'],
    highlight: 'Sample paid event — shows the payment flow',
    isPlaceholder: true,
  },
  {
    id: 'ev-clinic',
    title: 'MSME Digital Payments Clinic',
    subtitle: 'Get your shop ready for QR & online payments',
    status: 'upcoming',
    date: null,
    dateLabel: 'Q1 2027 · TBA',
    venue: 'Venue to be announced',
    fee: 0,
    tags: ['Seminar', 'MSME'],
    isPlaceholder: true,
  },
  // REAL past events — from the chamber's posters.
  {
    id: 'ev-security-seminar',
    title: 'Business Security, Safety & Peace and Order',
    subtitle: 'A safer business environment for a stronger Marikina',
    status: 'past',
    date: '2026-09-28',
    dateLabel: 'Sep 28, 2026 · Monday',
    timeLabel: '1:00 PM – 5:00 PM',
    venue: 'CITE, DTI-NCRO',
    address: '36 Russet St. SSS Village, Brgy. Concepcion Dos, Marikina City',
    fee: 0,
    posterUrl: '/images/poster-security-seminar.webp',
    speaker: { name: 'PCol. Jenny Tecson', role: 'Chief of Police' },
    partners: ['DTI National Capital Regional Office', 'Bagong Pilipinas'],
    tags: ['Free seminar', 'Safety'],
    isPlaceholder: false,
  },
  {
    id: 'ev-outreach',
    title: 'Community Outreach Program',
    subtitle: 'With the Marikina City Police Station',
    status: 'past',
    date: '2026-06-27',
    dateLabel: 'Jun 27, 2026 · Saturday',
    timeLabel: '9:00 AM',
    venue: 'Agora 2 Complex',
    address: 'Brgy. Sto. Niño, Marikina City',
    fee: 0,
    posterUrl: '/images/poster-outreach.webp',
    partners: ['Marikina City Police Station'],
    tags: ['Outreach', 'Community'],
    highlight: 'At least 150 participants expected',
    isPlaceholder: false,
  },
  {
    id: 'ev-leadership-night',
    title: 'Business Leadership Night',
    subtitle: 'Leading Beyond Challenges: Adapt, Evolve, Succeed',
    status: 'past',
    date: null,
    dateLabel: 'General Membership Meeting',
    venue: 'PCCI New Marikina',
    fee: 0,
    posterUrl: '/images/poster-gmm-1.webp',
    tags: ['GMM', 'Leadership'],
    highlight: 'Backed by 12 partner brands',
    isPlaceholder: false,
  },
];

// PLACEHOLDER amount — awaiting the board's approved dues.
export const membershipPlan: MembershipPlan = {
  id: 'regular',
  name: 'Regular Membership',
  annualDues: 3000,
  isPlaceholderAmount: true,
};

export const paymentMethods: PaymentMethod[] = [
  { id: 'gcash', label: 'GCash', note: 'Pay with your GCash wallet' },
  { id: 'maya', label: 'Maya', note: 'Maya wallet or QR Ph' },
  { id: 'card', label: 'Card', note: 'Visa / Mastercard, debit or credit' },
  { id: 'bank', label: 'Online banking', note: 'BPI, BDO, UnionBank & more' },
];
