/** MOCK — About page content. Items flagged isPlaceholder / isDraft need chamber confirmation. */
import type { Committee, Milestone, Officer, OrgStatement, Pillar, SealPart, Supporter } from '../types';

export const pillars: Pillar[] = [
  { id: 'connect', index: '01', title: 'Connect', body: 'General membership meetings, leadership nights and business mixers that put owners, executives and professionals in the same room.', points: ['General Membership Meetings', 'Business Leadership Nights', 'Member-to-member referrals'] },
  { id: 'grow', index: '02', title: 'Grow', body: 'Seminars and clinics with partners such as DTI-NCRO on security, compliance and the practical skills growing businesses need.', points: ['Seminars with DTI-NCRO', 'Business safety briefings', 'MSME skills clinics'] },
  { id: 'advocate', index: '03', title: 'Advocate', body: 'A collective voice before the city and national agencies on the policies that affect how business is done in Marikina.', points: ['Policy dialogues', 'Peace & order coordination', 'Ease-of-doing-business feedback'] },
  { id: 'give', index: '04', title: 'Give back', body: 'Community programmes with the Marikina City Police Station and partner organisations, because strong businesses need strong communities.', points: ['Community outreach', 'Partner-backed drives', 'Member volunteering'] },
];

// DRAFT — mission, vision and history wording to be approved by the Board.
export const orgStatement: OrgStatement = {
  mission:
    'To unite and empower the business community of Marikina through advocacy, capacity-building, networking and partnership with government — so that every enterprise, from micro to large, can grow responsibly.',
  vision:
    'A thriving, competitive and progressive Marikina where business and community prosper together.',
  history: [
    'PCCI New Marikina was organised in 2013 by local business owners who saw the need for one organised voice for Marikina’s enterprises — from the city’s heritage shoemakers to its growing service and technology firms.',
    'As a local chapter of the Philippine Chamber of Commerce and Industry, the chamber links Marikina businesses to a national network while focusing on local concerns: ease of doing business, peace and order, and the growth of MSMEs.',
    'Today the chamber holds general membership meetings, seminars with government partners such as DTI-NCRO, leadership nights, and community programmes with the Marikina City Police Station.',
  ],
  nationalAffiliation:
    'PCCI New Marikina is a member chamber of the Philippine Chamber of Commerce and Industry (PCCI), the country’s largest business organisation, giving members access to national advocacy, trade missions and programmes.',
  photo: { src: '/images/community-members.webp', caption: 'Chamber members and officers' },
  isDraft: true,
};

export const sealParts: SealPart[] = [
  { id: 'pair', label: 'The Pair', title: 'A shoe and a heel', body: 'A men’s leather shoe beside a high heel — a tribute to Marikina’s shoemaking heritage and the men and women who carry it forward.', focus: { x: 50, y: 36, zoom: 1.7 } },
  { id: 'river', label: 'The River', title: 'The blue ribbon', body: 'The Marikina River runs through the seal the way it runs through the city — the lifeline businesses grew along.', focus: { x: 50, y: 56, zoom: 1.6 } },
  { id: 'gear', label: 'The Gear', title: 'Commerce and industry', body: 'Commerce and industry working together. Like a gear, the chamber moves when its members move together.', focus: { x: 51, y: 70, zoom: 2.1 } },
  { id: 'stars', label: 'The Stars', title: 'Two rows of stars', body: 'Stars flank the seal on both sides, representing a standard of excellence for members.', focus: { x: 13, y: 36, zoom: 2.4 } },
  { id: 'year', label: '2013', title: 'Where it started', body: 'The year PCCI New Marikina was founded, set at the centre of the gear.', focus: { x: 50, y: 76, zoom: 3 } },
];

export const milestones: Milestone[] = [
  { id: 'm-2013', when: '2013', title: 'The chapter is founded', body: 'PCCI New Marikina, Inc. is formed by local business owners as a chapter of the Philippine Chamber of Commerce & Industry.' },
  { id: 'm-outreach', when: 'Jun 27, 2026', title: 'Community outreach', body: 'Supporting the Marikina City Police Station’s Community Outreach Program at the Agora 2 Complex, Brgy. Sto. Niño.' },
  { id: 'm-seminar', when: 'Sep 28, 2026', title: 'Business security seminar', body: 'A free seminar with DTI-NCRO on business security, safety and peace & order, with PCol. Jenny Tecson, Chief of Police.' },
  { id: 'm-gmm', when: '2026', title: 'Business Leadership Night', body: 'A General Membership Meeting themed “Leading Beyond Challenges: Adapt, Evolve, Succeed”, backed by twelve partner brands.' },
];

// PLACEHOLDER — names, companies and photos to be supplied by the Secretariat.
const tba = 'To be announced';
export const officers: Officer[] = [
  { id: 'o1', name: tba, position: 'President', company: 'Company to be announced', photoUrl: null, group: 'Officers', isPlaceholder: true },
  { id: 'o2', name: tba, position: 'Executive Vice President', company: 'Company to be announced', photoUrl: null, group: 'Officers', isPlaceholder: true },
  { id: 'o3', name: tba, position: 'Vice President for Internal Affairs', company: 'Company to be announced', photoUrl: null, group: 'Officers', isPlaceholder: true },
  { id: 'o4', name: tba, position: 'Vice President for External Affairs', company: 'Company to be announced', photoUrl: null, group: 'Officers', isPlaceholder: true },
  { id: 'o5', name: tba, position: 'Corporate Secretary', company: 'Company to be announced', photoUrl: null, group: 'Officers', isPlaceholder: true },
  { id: 'o6', name: tba, position: 'Treasurer', company: 'Company to be announced', photoUrl: null, group: 'Officers', isPlaceholder: true },
  { id: 'd1', name: tba, position: 'Director', company: 'Company to be announced', photoUrl: null, group: 'Board of Directors', isPlaceholder: true },
  { id: 'd2', name: tba, position: 'Director', company: 'Company to be announced', photoUrl: null, group: 'Board of Directors', isPlaceholder: true },
  { id: 'd3', name: tba, position: 'Director', company: 'Company to be announced', photoUrl: null, group: 'Board of Directors', isPlaceholder: true },
  { id: 'd4', name: tba, position: 'Director', company: 'Company to be announced', photoUrl: null, group: 'Board of Directors', isPlaceholder: true },
];

export const committees: Committee[] = [
  { id: 'membership', name: 'Membership Committee', description: 'Reviews applications, welcomes new members and keeps the directory accurate.', focus: ['Application vetting', 'Member onboarding', 'Renewals'], chair: tba, isPlaceholder: true },
  { id: 'ways-means', name: 'Ways & Means Committee', description: 'Plans fundraising and sponsorships that keep chamber programmes sustainable.', focus: ['Sponsorships', 'Fundraising events', 'Budget planning'], chair: tba, isPlaceholder: true },
  { id: 'msme', name: 'MSME Development Committee', description: 'Runs seminars, clinics and mentoring for micro, small and medium enterprises.', focus: ['Seminars & clinics', 'Mentoring', 'Access to finance'], chair: tba, isPlaceholder: true },
  { id: 'advocacy', name: 'Advocacy Committee', description: 'Represents members on local ordinances, permits, taxation and peace and order.', focus: ['Policy positions', 'LGU dialogues', 'Peace & order'], chair: tba, isPlaceholder: true },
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
