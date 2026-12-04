/** MOCK — news, resources and gallery. Event recaps use facts from the chamber's posters; others are SAMPLE. */
import type { Album, Article, Resource } from '../types';

const SAMPLE_BODY = [
  'This is a sample article used to preview the layout of the Advocacy & News section. The Secretariat will publish the chamber’s actual articles here through the content management system.',
  'Articles in this category will cover updates relevant to Marikina businesses, with links to official sources and the chamber’s position where applicable.',
];

export const articles: Article[] = [
  {
    slug: 'recap-business-security-safety-seminar',
    title: 'Recap: Business Security, Safety & Peace and Order seminar with DTI-NCRO',
    category: 'Event Recap',
    date: '2026-09-29',
    author: 'PCCI New Marikina Secretariat',
    excerpt: 'Members and local entrepreneurs joined the chamber and DTI-NCRO for a free seminar on keeping businesses safe, with Marikina’s Chief of Police as guest speaker.',
    body: [
      'On September 28, 2026, PCCI New Marikina and the Department of Trade and Industry – National Capital Regional Office held a free seminar on Business Security, Safety & Peace and Order at CITE, DTI-NCRO in Brgy. Concepcion Dos.',
      'Guest speaker PCol. Jenny Tecson, Chief of Police, discussed awareness and prevention, stronger partnership between businesses and law enforcement, and practical steps to make establishments safer.',
      'The seminar carried the theme “A safer business environment for a stronger Marikina” — part of the chamber’s commitment to “Safe people, safe businesses, a stronger Marikina.”',
    ],
    coverUrl: '/images/poster-security-seminar.webp',
    isPlaceholder: false,
  },
  {
    slug: 'recap-community-outreach-marikina-police',
    title: 'PCCI New Marikina supports Marikina City Police Station outreach',
    category: 'Event Recap',
    date: '2026-06-28',
    author: 'PCCI New Marikina Secretariat',
    excerpt: 'The chamber joined the Marikina City Police Station’s Community Outreach Program at the Agora 2 Complex, Brgy. Sto. Niño.',
    body: [
      'On June 27, 2026, PCCI New Marikina supported the Marikina City Police Station in its Community Outreach Program held at the Agora 2 Complex in Brgy. Sto. Niño, with at least 150 participants expected.',
      'The chamber extends its thanks to all members and partners who continuously support community-building initiatives. Stronger communities, stronger partnerships — a stronger Marikina.',
    ],
    coverUrl: '/images/outreach-2026.webp',
    isPlaceholder: false,
  },
  {
    slug: 'business-leadership-night-thank-you',
    title: 'Thank you to the partners of Business Leadership Night',
    category: 'Press Release',
    date: null,
    author: 'PCCI New Marikina Secretariat',
    excerpt: 'Twelve partner brands made our General Membership Meeting — “Leading Beyond Challenges: Adapt, Evolve, Succeed” — possible.',
    body: [
      'PCCI New Marikina thanks the partners of its General Membership Meeting and Business Leadership Night, themed “Leading Beyond Challenges: Adapt, Evolve, Succeed.”',
      'Our thanks go to Tayawa Tolentino CPAs & Company, Sundays Café & Restaurant, Pan de Amerikana, Greenpro Air Conditioning Systems Inc., Our Lady of Perpetual Succor College, Nicholethes Fashion, Tropical Palm Herb Manufacturing, Security Bank, Imprenta Republika, Adaptis by NTT DATA, DNA Creamery and RCBC.',
    ],
    coverUrl: '/images/poster-gmm-2.webp',
    isPlaceholder: false,
  },
  {
    slug: 'sample-business-permit-renewal-reminders',
    title: 'Sample: Reminders for business permit renewal in Marikina',
    category: 'LGU & Ordinances',
    date: '2026-11-20',
    author: 'Advocacy Committee',
    excerpt: 'A sample article showing how updates on local ordinances and permits will appear.',
    body: SAMPLE_BODY,
    coverUrl: null,
    isPlaceholder: true,
  },
  {
    slug: 'sample-bir-updates-for-msmes',
    title: 'Sample: BIR updates every MSME should know',
    category: 'Tax & BIR',
    date: '2026-11-05',
    author: 'MSME Development Committee',
    excerpt: 'A sample article showing how tax and BIR advisories will appear.',
    body: SAMPLE_BODY,
    coverUrl: null,
    isPlaceholder: true,
  },
  {
    slug: 'sample-chamber-statement',
    title: 'Sample: Chamber statement on ease of doing business',
    category: 'Press Release',
    date: '2026-10-18',
    author: 'PCCI New Marikina',
    excerpt: 'A sample press release layout.',
    body: SAMPLE_BODY,
    coverUrl: null,
    isPlaceholder: true,
  },
];

// PLACEHOLDER files — to be uploaded by the Secretariat via the CMS.
export const resources: Resource[] = [
  { id: 'r1', title: 'Membership Application Guide', description: 'Requirements, tiers and step-by-step application process.', category: 'Membership', fileType: 'PDF', size: '420 KB', access: 'public', updated: '2026-11-01', isPlaceholder: true },
  { id: 'r2', title: 'Membership Information Sheet (printable)', description: 'Printable form for walk-in applicants at the Secretariat.', category: 'Membership', fileType: 'PDF', size: '180 KB', access: 'public', updated: '2026-11-01', isPlaceholder: true },
  { id: 'r3', title: 'Sponsorship Deck 2027', description: 'Partnership packages for chamber events and programmes.', category: 'Sponsorship', fileType: 'PDF', size: '3.2 MB', access: 'public', updated: '2026-11-15', isPlaceholder: true },
  { id: 'r4', title: 'Business Permit Guide — Marikina City', description: 'Checklist for new and renewing business permits.', category: 'Business Guides', fileType: 'PDF', size: '650 KB', access: 'public', updated: '2026-10-20', isPlaceholder: true },
  { id: 'r5', title: 'BIR Registration Checklist for MSMEs', description: 'Documents and forms for registering with the BIR.', category: 'Business Guides', fileType: 'PDF', size: '310 KB', access: 'members', updated: '2026-10-20', isPlaceholder: true },
  { id: 'r6', title: 'Seminar slides: Business Security, Safety & Peace and Order', description: 'Presentation materials from the September 2026 seminar.', category: 'Seminar Materials', fileType: 'PDF', size: '5.8 MB', access: 'members', updated: '2026-09-30', isPlaceholder: true },
  { id: 'r7', title: 'Member-to-Member Perks Directory', description: 'Discounts and perks members offer one another.', category: 'Membership', fileType: 'PDF', size: '240 KB', access: 'members', updated: '2026-11-10', isPlaceholder: true },
];

export const albums: Album[] = [
  {
    id: 'al-around-the-chamber',
    title: 'Around the chamber',
    category: 'Networking Nights',
    date: null,
    coverUrl: '/images/community-meeting.webp',
    photos: [
      { src: '/images/community-meeting.webp', caption: 'Members at a PCCI New Marikina membership meeting' },
      { src: '/images/community-fellowship.webp', caption: 'Members and guests at a chamber gathering' },
      { src: '/images/community-members.webp', caption: 'Chamber members and officers' },
      { src: '/images/community-seminar.webp', caption: 'Participants at a chamber seminar' },
      { src: '/images/community-awards.webp', caption: 'Recognition on stage' },
    ],
    // Real chamber photos; event names and dates to be confirmed by the Secretariat.
    isPlaceholder: true,
  },
  {
    id: 'al-outreach-2026',
    title: 'Community Outreach with Marikina City Police Station',
    category: 'Outreach',
    date: '2026-06-27',
    coverUrl: '/images/outreach-2026.webp',
    photos: [
      { src: '/images/outreach-2026.webp', caption: 'Chamber members with officers of the Marikina City Police Station' },
      { src: '/images/poster-outreach.webp', caption: 'PCCI New Marikina in Action — thank-you card' },
    ],
    isPlaceholder: false,
  },
  {
    id: 'al-security-seminar',
    title: 'Business Security, Safety & Peace and Order Seminar',
    category: 'Seminars',
    date: '2026-09-28',
    coverUrl: '/images/poster-security-seminar.webp',
    photos: [
      { src: '/images/poster-security-seminar.webp', caption: 'Seminar poster — with DTI-NCRO' },
      { src: null, caption: 'Event photos to be uploaded' },
      { src: null, caption: 'Event photos to be uploaded' },
    ],
    isPlaceholder: false,
  },
  {
    id: 'al-leadership-night',
    title: 'Business Leadership Night',
    category: 'Networking Nights',
    date: null,
    coverUrl: '/images/poster-gmm-1.webp',
    photos: [
      { src: '/images/poster-gmm-1.webp', caption: 'Thank you to our partners' },
      { src: '/images/poster-gmm-2.webp', caption: 'Thank you to our partners' },
    ],
    isPlaceholder: false,
  },
  {
    id: 'al-induction-sample',
    title: 'Induction of Officers & New Members',
    category: 'Induction Ceremonies',
    date: '2026-01-24',
    coverUrl: '/images/community-awards.webp',
    photos: [
      { src: '/images/community-awards.webp', caption: 'Sample photo — officers and members on stage' },
      { src: null, caption: 'Photos to be uploaded' },
      { src: null, caption: 'Photos to be uploaded' },
    ],
    isPlaceholder: true,
  },
];
