/** MOCK — site configuration, membership tiers, payment setup, demo logins. */
import type { BankAccount, DemoLogin, MembershipTier, NavGroup, PaymentMethod, RequiredDocument, SiteConfig, Stat } from '../types';

export const navGroups: NavGroup[] = [
  {
    label: 'About',
    items: [
      { label: 'About the chamber', path: '/about', hint: 'Mission, vision and history' },
      { label: 'Board & committees', path: '/about#leadership', hint: 'Officers, directors and committees' },
      { label: 'Media gallery', path: '/gallery', hint: 'Photos from chamber events' },
    ],
  },
  {
    label: 'Directory',
    items: [
      { label: 'Members directory', path: '/members', hint: 'Find a member business' },
      { label: 'Affiliates & partners', path: '/affiliates', hint: 'Institutions we work with' },
    ],
  },
  { label: 'Events', path: '/events' },
  { label: 'News', path: '/news' },
  { label: 'Resources', path: '/resources' },
  { label: 'Contact', path: '/contact' },
];

export const siteConfig: SiteConfig = {
  shortName: 'PCCI New Marikina',
  legalName: 'Philippine Chamber of Commerce & Industry – New Marikina, Inc.',
  founded: 2013,
  tagline: 'Empowering Marikina businesses.',
  filipinoLine: 'Mas matatag na negosyo. Mas progresibong Marikina.',
  email: 'pccimarikinaorg@gmail.com',
  // TODO(chamber): confirm phone, office hours and social links.
  phone: null,
  address: 'Legislative Building, Marikina City Hall, Marikina City, Metro Manila',
  officeHours: null,
  mapQuery: 'Marikina City Hall, Marikina City',
  socials: [
    { label: 'Facebook', url: null },
    { label: 'LinkedIn', url: null },
  ],
};

// PLACEHOLDER figures — replace with live counts from the API.
export const stats: Stat[] = [
  { id: 'members', value: 120, suffix: '+', label: 'Active member businesses', isPlaceholder: true },
  { id: 'events', value: 12, label: 'Chamber events a year', isPlaceholder: true },
  { id: 'partners', value: 15, suffix: '+', label: 'Partner institutions', isPlaceholder: true },
  { id: 'founded', value: 2013, label: 'Serving Marikina since', isPlaceholder: false },
];

// PLACEHOLDER amounts — awaiting board-approved dues.
export const membershipTiers: MembershipTier[] = [
  { id: 'micro', name: 'Micro Enterprise', description: 'Assets up to ₱3M — sari-sari stores, home-based and start-up businesses.', annualFee: 2000, isPlaceholderAmount: true },
  { id: 'small', name: 'Small Enterprise', description: 'Assets ₱3M–₱15M — established local shops, workshops and service firms.', annualFee: 3500, isPlaceholderAmount: true },
  { id: 'medium', name: 'Medium Enterprise', description: 'Assets ₱15M–₱100M — multi-branch businesses and manufacturers.', annualFee: 6000, isPlaceholderAmount: true },
  { id: 'large', name: 'Large Enterprise', description: 'Assets above ₱100M — corporations and large employers.', annualFee: 12000, isPlaceholderAmount: true },
  { id: 'associate', name: 'Associate Member', description: 'Professionals, practitioners and individuals supporting local enterprise.', annualFee: 1500, isPlaceholderAmount: true },
];

export const requiredDocuments: RequiredDocument[] = [
  { id: 'registration', label: 'DTI or SEC Registration', hint: 'Certificate of Business Name (DTI) or SEC Certificate of Incorporation' },
  { id: 'permit', label: 'Mayor’s / Business Permit', hint: 'Current-year permit issued by the City of Marikina' },
  { id: 'bir2303', label: 'BIR Form 2303', hint: 'Certificate of Registration from the Bureau of Internal Revenue' },
];

export const paymentMethods: PaymentMethod[] = [
  { id: 'gcash', label: 'GCash', note: 'Pay with your GCash wallet', group: 'online' },
  { id: 'maya', label: 'Maya', note: 'Maya wallet or card', group: 'online' },
  { id: 'qrph', label: 'QR Ph', note: 'Scan with any bank or e-wallet app', group: 'online' },
  { id: 'card', label: 'Credit / Debit card', note: 'Visa or Mastercard', group: 'online' },
  { id: 'bank', label: 'Online banking', note: 'BPI, BDO, UnionBank and more', group: 'online' },
  { id: 'manual', label: 'Bank deposit / Check', note: 'Deposit, then upload your proof of payment', group: 'manual' },
];

// PLACEHOLDER — the Treasurer will supply the chamber's account.
export const bankAccount: BankAccount = {
  bank: 'To be provided by the Treasurer',
  accountName: 'Philippine Chamber of Commerce & Industry – New Marikina, Inc.',
  accountNumber: '•••• •••• ••••',
  isPlaceholder: true,
};

export const demoLogins: DemoLogin[] = [
  { accountId: 'acc-juan', label: 'Active member (renewal due soon)', email: 'juan@sapateroatelier.ph', status: 'ACTIVE' },
  { accountId: 'acc-maria', label: 'Approved — awaiting payment', email: 'maria@riverbankroasters.ph', status: 'APPROVED_FOR_PAYMENT' },
  { accountId: 'acc-ana', label: 'Application under review', email: 'ana@tumanatextile.ph', status: 'PENDING_REVIEW' },
  { accountId: 'acc-carlo', label: 'Expired membership', email: 'carlo@malandaymetal.ph', status: 'EXPIRED' },
];
