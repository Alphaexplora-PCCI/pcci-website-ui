/**
 * CONTENT, fixed website text and settings that are not managed in the
 * admin panel: menu, contact details, home-page figures, the documents an
 * application needs, payment options and the chamber's bank account.
 * Edit this file to change them. (Everything else comes from the API.)
 */
import type { NavGroup, PaymentMethod, RequiredDocument, SiteConfig, Stat } from '../types';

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

// PLACEHOLDER figures, replace with live counts from the API.
export const stats: Stat[] = [
  { id: 'members', value: 120, suffix: '+', label: 'Active member businesses', isPlaceholder: true },
  { id: 'events', value: 12, label: 'Chamber events a year', isPlaceholder: true },
  { id: 'partners', value: 15, suffix: '+', label: 'Partner institutions', isPlaceholder: true },
  { id: 'founded', value: 2013, label: 'Serving Marikina since', isPlaceholder: false },
];

export const requiredDocuments: RequiredDocument[] = [
  { id: 'registration', label: 'DTI or SEC Registration', hint: 'Certificate of Business Name (DTI) or SEC Certificate of Incorporation' },
  { id: 'permit', label: 'Mayor’s / Business Permit', hint: 'Current-year permit issued by the City of Marikina' },
  { id: 'bir2303', label: 'BIR Form 2303', hint: 'Certificate of Registration from the Bureau of Internal Revenue' },
];

export const paymentMethods: PaymentMethod[] = [
  { id: 'gcash', label: 'GCash', note: 'Pay with your GCash wallet' },
  { id: 'maya', label: 'Maya', note: 'Maya wallet or card' },
  { id: 'qrph', label: 'QR Ph', note: 'Scan with any bank or e-wallet app' },
  { id: 'card', label: 'Credit / Debit card', note: 'Visa or Mastercard' },
  { id: 'bank', label: 'Online banking', note: 'BPI, BDO, UnionBank and more' },
];

