/** MOCK — sample data for the admin panel (frontend demo only). */
import type { ActivityItem, AdminUser, EventRegistration, MembershipApplication } from '../types';
import { accounts } from './accounts';

export const demoAdmin: AdminUser = { name: 'Secretariat', email: 'admin@pccinewmarikina.ph' };

const doc = (id: MembershipApplication['documents'][number]['id'], fileName: string, size: number) => ({ id, fileName, size });

export const applications: MembershipApplication[] = [
  {
    id: 'app-ana',
    accountId: 'acc-ana',
    reference: 'NM-APP-2026-0131',
    applicant: { firstName: 'Ana', lastName: 'Reyes', contactNumber: '0919 555 0101', email: 'ana@tumanatextile.ph' },
    businessName: 'Tumana Textile House',
    tierId: 'small',
    documents: [doc('registration', 'DTI-certificate-tumana.pdf', 412_000), doc('permit', 'mayors-permit-2026.pdf', 288_000), doc('bir2303', 'BIR-2303.jpg', 640_000)],
    status: 'PENDING_REVIEW',
    submittedAt: '2026-11-26T09:14:00+08:00',
    paymentToken: null,
  },
  {
    id: 'app-bayan',
    accountId: null,
    reference: 'NM-APP-2026-0134',
    applicant: { firstName: 'Ramon', lastName: 'Bautista', contactNumber: '0917 880 2211', email: 'ramon@bayanihanprint.ph' },
    businessName: 'Bayanihan Print Shop',
    tierId: 'micro',
    documents: [doc('registration', 'DTI-bayanihan-print.pdf', 350_000), doc('permit', 'permit-bayanihan.png', 910_000), doc('bir2303', '2303-bayanihan.pdf', 205_000)],
    status: 'PENDING_REVIEW',
    submittedAt: '2026-11-29T15:40:00+08:00',
    paymentToken: null,
  },
  {
    id: 'app-sunrise',
    accountId: null,
    reference: 'NM-APP-2026-0136',
    applicant: { firstName: 'Liza', lastName: 'Gatchalian', contactNumber: '0918 404 7788', email: 'liza@sunrisebakeshop.ph' },
    businessName: 'Sunrise Bakeshop',
    tierId: 'micro',
    documents: [doc('registration', 'DTI-sunrise.pdf', 298_000), doc('permit', 'mayors-permit.pdf', 330_000), doc('bir2303', 'BIR2303-sunrise.pdf', 180_000)],
    status: 'PENDING_REVIEW',
    submittedAt: '2026-12-02T10:05:00+08:00',
    paymentToken: null,
  },
  {
    id: 'app-maria',
    accountId: 'acc-maria',
    reference: 'NM-APP-2026-0118',
    applicant: { firstName: 'Maria', lastName: 'Santos', contactNumber: '0918 222 3344', email: 'maria@riverbankroasters.ph' },
    businessName: 'Riverbank Roasters',
    tierId: 'micro',
    documents: [doc('registration', 'DTI-riverbank.pdf', 380_000), doc('permit', 'permit-2026.pdf', 260_000), doc('bir2303', 'bir-2303.pdf', 190_000)],
    status: 'APPROVED_FOR_PAYMENT',
    submittedAt: '2026-11-10T11:20:00+08:00',
    paymentToken: 'demo-approved',
    reviewNote: 'Documents complete.',
    reviewedAt: '2026-11-14T16:00:00+08:00',
  },
  {
    id: 'app-quick',
    accountId: null,
    reference: 'NM-APP-2026-0109',
    applicant: { firstName: 'Paolo', lastName: 'Cruz', contactNumber: '0921 300 4455', email: 'paolo@quickfixmotors.ph' },
    businessName: 'QuickFix Motors',
    tierId: 'small',
    documents: [doc('registration', 'dti.pdf', 300_000), doc('permit', 'permit-2024.pdf', 240_000), doc('bir2303', '2303.pdf', 160_000)],
    status: 'REJECTED',
    submittedAt: '2026-10-30T13:00:00+08:00',
    paymentToken: null,
    reviewNote: 'Mayor’s Permit is from 2024 — please re-apply with the current permit.',
    reviewedAt: '2026-11-03T10:30:00+08:00',
  },
];

export const activity: ActivityItem[] = [
  { id: 'act-7', at: '2026-12-02T08:40:00+08:00', kind: 'event', text: 'Noel Manalo registered 1 ticket for Induction of Officers & New Members.' },
  { id: 'act-6', at: '2026-12-01T17:05:00+08:00', kind: 'payment', text: 'Gearline Fabrication Co. uploaded a deposit slip for annual dues — to verify.' },
  { id: 'act-0', at: '2026-11-30T19:12:00+08:00', kind: 'event', text: 'Bea Tolentino registered 3 tickets for Paskong Negosyo — deposit to verify.' },
  { id: 'act-1', at: '2026-12-02T10:05:00+08:00', kind: 'application', text: 'New application from Sunrise Bakeshop (Micro Enterprise).' },
  { id: 'act-2', at: '2026-11-29T15:40:00+08:00', kind: 'application', text: 'New application from Bayanihan Print Shop (Micro Enterprise).' },
  { id: 'act-3', at: '2026-11-26T09:14:00+08:00', kind: 'application', text: 'New application from Tumana Textile House (Small Enterprise).' },
  { id: 'act-4', at: '2026-11-18T14:22:00+08:00', kind: 'payment', text: 'Juan Dela Cruz paid ₱2,400 for Paskong Negosyo (2 tickets).' },
  { id: 'act-5', at: '2026-11-14T16:00:00+08:00', kind: 'application', text: 'Riverbank Roasters approved — payment link sent.' },
];

/**
 * Event registrations as the secretariat sees them (attendee lists and
 * check-in). Juan's registration mirrors the copy in his portal account.
 */
const juanXmas = accounts[0]!;
const bea = { firstName: 'Bea', lastName: 'Tolentino', contactNumber: '0917 315 2020', email: 'bea@tolentinodesigns.ph' };
const noel = { firstName: 'Noel', lastName: 'Manalo', contactNumber: '0928 611 0420', email: 'noel.manalo@gmail.com' };

export const registrations: EventRegistration[] = [
  {
    reference: 'EV-2026-B3TOL',
    eventId: 'ev-xmas-2026',
    registrant: bea,
    tickets: [
      { id: 't-bea-1', code: 'EV-XMAS-B3T1', eventId: 'ev-xmas-2026', attendeeName: 'Bea Tolentino', attendeeEmail: bea.email, rate: 'Guest', status: 'PENDING_PAYMENT' },
      { id: 't-bea-2', code: 'EV-XMAS-B3T2', eventId: 'ev-xmas-2026', attendeeName: 'Marco Tolentino', attendeeEmail: '', rate: 'Guest', status: 'PENDING_PAYMENT' },
      { id: 't-bea-3', code: 'EV-XMAS-B3T3', eventId: 'ev-xmas-2026', attendeeName: 'Iya Ramos', attendeeEmail: '', rate: 'Guest', status: 'PENDING_PAYMENT' },
    ],
    payment: {
      id: 'pay-bea-xmas',
      receiptNo: 'PR-2026-0349',
      date: '2026-11-30',
      description: 'Paskong Negosyo: Christmas Fellowship — 3 tickets',
      items: [{ label: 'Guest ticket', quantity: 3, unitPrice: 1800 }],
      total: 5400,
      method: 'manual',
      status: 'PENDING_VERIFICATION',
      billing: { businessName: 'Tolentino Designs', businessAddress: 'Brgy. Sta. Elena, Marikina City', tin: '312-554-901-000' },
      payer: bea,
      orIssued: false,
      context: { kind: 'event', eventId: 'ev-xmas-2026', registrationRef: 'EV-2026-B3TOL', accountId: null },
    },
    submittedAt: '2026-11-30T19:12:00+08:00',
  },
  {
    reference: 'EV-2026-J7Q2K',
    eventId: 'ev-xmas-2026',
    registrant: juanXmas.person,
    tickets: juanXmas.registrations[0]!.tickets,
    payment: juanXmas.payments[1]!,
    submittedAt: '2026-11-18T14:22:00+08:00',
  },
  {
    reference: 'EV-2026-N0MAN',
    eventId: 'ev-induction-2027',
    registrant: noel,
    tickets: [{ id: 't-noel-1', code: 'EV-INDU-N0M1', eventId: 'ev-induction-2027', attendeeName: 'Noel Manalo', attendeeEmail: noel.email, rate: 'Guest', status: 'VALID' }],
    payment: {
      id: 'pay-noel-ind',
      receiptNo: 'PR-2026-0352',
      date: '2026-12-02',
      description: 'Induction of Officers & New Members — 1 ticket',
      items: [{ label: 'Guest ticket', quantity: 1, unitPrice: 1500 }],
      total: 1500,
      method: 'gcash',
      status: 'PAID',
      billing: { businessName: 'Noel Manalo', businessAddress: 'Brgy. Parang, Marikina City', tin: '' },
      payer: noel,
      orIssued: false,
      context: { kind: 'event', eventId: 'ev-induction-2027', registrationRef: 'EV-2026-N0MAN', accountId: null },
    },
    submittedAt: '2026-12-02T08:40:00+08:00',
  },
  {
    reference: 'EV-2026-J2H9D',
    eventId: 'ev-security-seminar',
    registrant: juanXmas.person,
    tickets: juanXmas.registrations[1]!.tickets,
    payment: null,
    submittedAt: '2026-05-02T10:00:00+08:00',
  },
];
