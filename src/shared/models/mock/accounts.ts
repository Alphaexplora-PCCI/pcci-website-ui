/** MOCK — demo member accounts for the portal (frontend demo only). */
import type { MemberAccount, PaymentRecord } from '../types';

const billingJuan = { businessName: 'Sapatero Atelier', businessAddress: 'Brgy. Concepcion Uno, Marikina City', tin: '123-456-789-000' };
const juan = { firstName: 'Juan', lastName: 'Dela Cruz', contactNumber: '0917 123 4567', email: 'juan@sapateroatelier.ph' };

const juanPayments: PaymentRecord[] = [
  {
    id: 'pay-1',
    receiptNo: 'PR-2025-0141',
    date: '2025-12-15',
    description: 'Annual membership dues 2026 — Small Enterprise',
    items: [{ label: 'Annual dues — Small Enterprise', quantity: 1, unitPrice: 3500 }],
    total: 3500,
    method: 'gcash',
    status: 'PAID',
    billing: billingJuan,
    payer: juan,
    orIssued: true,
  },
  {
    id: 'pay-2',
    receiptNo: 'PR-2026-0322',
    date: '2026-11-18',
    description: 'Paskong Negosyo: Christmas Fellowship — 2 tickets',
    items: [{ label: 'Member ticket', quantity: 2, unitPrice: 1200 }],
    total: 2400,
    method: 'maya',
    status: 'PAID',
    billing: billingJuan,
    payer: juan,
    orIssued: false,
  },
];

export const accounts: MemberAccount[] = [
  {
    id: 'acc-juan',
    person: juan,
    memberId: 'PCCI-NM-2019-0042',
    businessName: 'Sapatero Atelier',
    memberSlug: 'sapatero-atelier',
    tierId: 'small',
    status: 'ACTIVE',
    memberSince: 2019,
    expiresOn: '2026-12-20',
    applicationRef: 'NM-APP-2019-0042',
    paymentToken: null,
    registrations: [
      {
        eventId: 'ev-xmas-2026',
        attended: false,
        tickets: [
          { id: 't-1', code: 'EV-XMAS-7Q2K', eventId: 'ev-xmas-2026', attendeeName: 'Juan Dela Cruz', attendeeEmail: 'juan@sapateroatelier.ph', rate: 'Member', status: 'VALID' },
          { id: 't-2', code: 'EV-XMAS-8M4P', eventId: 'ev-xmas-2026', attendeeName: 'Liza Dela Cruz', attendeeEmail: 'liza@sapateroatelier.ph', rate: 'Member', status: 'VALID' },
        ],
      },
      {
        eventId: 'ev-security-seminar',
        attended: true,
        tickets: [
          { id: 't-3', code: 'EV-SEC-2H9D', eventId: 'ev-security-seminar', attendeeName: 'Juan Dela Cruz', attendeeEmail: 'juan@sapateroatelier.ph', rate: 'Member', status: 'USED' },
        ],
      },
    ],
    payments: juanPayments,
  },
  {
    id: 'acc-maria',
    person: { firstName: 'Maria', lastName: 'Santos', contactNumber: '0918 222 3344', email: 'maria@riverbankroasters.ph' },
    memberId: null,
    businessName: 'Riverbank Roasters',
    memberSlug: null,
    tierId: 'micro',
    status: 'APPROVED_FOR_PAYMENT',
    memberSince: null,
    expiresOn: null,
    applicationRef: 'NM-APP-2026-0118',
    paymentToken: 'demo-approved',
    registrations: [],
    payments: [],
  },
  {
    id: 'acc-ana',
    person: { firstName: 'Ana', lastName: 'Reyes', contactNumber: '0919 555 0101', email: 'ana@tumanatextile.ph' },
    memberId: null,
    businessName: 'Tumana Textile House',
    memberSlug: null,
    tierId: 'small',
    status: 'PENDING_REVIEW',
    memberSince: null,
    expiresOn: null,
    applicationRef: 'NM-APP-2026-0131',
    paymentToken: null,
    registrations: [],
    payments: [],
  },
  {
    id: 'acc-carlo',
    person: { firstName: 'Carlo', lastName: 'Mendoza', contactNumber: '0920 777 8899', email: 'carlo@malandaymetal.ph' },
    memberId: 'PCCI-NM-2014-0007',
    businessName: 'Malanday Metalcraft',
    memberSlug: 'malanday-metalcraft',
    tierId: 'medium',
    status: 'EXPIRED',
    memberSince: 2014,
    expiresOn: '2026-09-30',
    applicationRef: 'NM-APP-2014-0007',
    paymentToken: null,
    registrations: [],
    payments: [],
  },
];
