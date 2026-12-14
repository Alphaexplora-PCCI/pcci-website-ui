/**
 * Privacy Policy and Terms of Use for the PCCI New Marikina website.
 *
 * DRAFT for the chamber's Data Protection Officer or counsel to review.
 * Text in [square brackets] is a decision only the chamber can make
 * (retention periods, refund rules, the DPO's name…); the website shows
 * those parts highlighted until they are replaced. Written to follow the
 * Data Privacy Act of 2012 (RA 10173). Not legal advice.
 */
import { siteConfig } from './site';

/** A paragraph, a bulleted list (an item may start with a bold lead), or a table. */
export type LegalBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: (string | [lead: string, text: string])[] }
  | { kind: 'table'; head: string[]; rows: string[][] };

export interface LegalSection {
  id: string;
  title: string;
  blocks: LegalBlock[];
}

export interface LegalDocument {
  title: string;
  /** "Last updated" date (YYYY-MM-DD). */
  updated: string;
  intro: string;
  sections: LegalSection[];
}

const ORG = siteConfig.legalName;
const ADDRESS = siteConfig.address;
const EMAIL = siteConfig.email;
const UPDATED = '2026-12-14';

const p = (text: string): LegalBlock => ({ kind: 'p', text });
const list = (...items: (string | [string, string])[]): LegalBlock => ({ kind: 'list', items });
const table = (head: string[], rows: string[][]): LegalBlock => ({ kind: 'table', head, rows });

/* ── Privacy Policy ──────────────────────────────────── */

export const privacyPolicy: LegalDocument = {
  title: 'Privacy Policy',
  updated: UPDATED,
  intro: `How ${ORG} collects, uses and protects personal data on this website, in line with the Data Privacy Act of 2012 (Republic Act No. 10173).`,
  sections: [
    {
      id: 'who-we-are',
      title: '1. Who we are and what this policy covers',
      blocks: [
        p(
          `${ORG} ("PCCI New Marikina", "the chamber", "we", "us") is the local chapter of the Philippine Chamber of Commerce and Industry serving the business community of Marikina City. Our office is at ${ADDRESS}.`,
        ),
        p(
          'This policy explains how we handle personal data on this website, in the Member Portal and in the Secretariat’s admin area, in line with the Data Privacy Act of 2012 (Republic Act No. 10173), its Implementing Rules and Regulations and the issuances of the National Privacy Commission (NPC). It covers:',
        ),
        list(
          'people who visit the website or send us an inquiry,',
          'businesses and their contact persons who apply for membership,',
          'members who use the Member Portal and are listed in the Members Directory,',
          'people who register for, RSVP to or attend our events, including guests named by someone else, and',
          'anyone who pays dues or event fees through the website.',
        ),
        p(
          `We are the personal information controller for all of this data. Our Data Protection Officer is [name of the DPO, once designated] and can be reached at ${EMAIL} [or a dedicated privacy mailbox].`,
        ),
      ],
    },
    {
      id: 'what-we-collect',
      title: '2. Personal data we collect',
      blocks: [
        p('We collect only what we need for each purpose. The table shows what, from whom and where it comes from.'),
        table(
          ['Who', 'What we collect', 'Where it comes from'],
          [
            ['People who send an inquiry', 'Name, email, mobile number (optional), subject and message', 'The contact form'],
            [
              'Membership applicants',
              'Contact person’s name, email and mobile number; business name; chosen membership tier; copies of the DTI or SEC registration, Mayor’s or Business Permit and BIR Form 2303',
              'The membership application form',
            ],
            [
              'Members',
              'Login email, a one-way hash of the password, member ID, membership status and validity, dues and payment history, event tickets and RSVP answers, requests to change the login email, and a record of sign-ins and changes',
              'The member and the Secretariat',
            ],
            [
              'Directory listings',
              'What the member chooses to publish about the business: name, logo, industry, barangay, address, contact details, description, website and social links, and member perks',
              'The member, in the Member Portal',
            ],
            [
              'Event registrants and attendees',
              'Registrant’s name, email and mobile number; the name and email of each attendee; ticket codes; whether and when each ticket was checked in at the door',
              'The registration form, the member’s RSVP, and door check-in',
            ],
            [
              'Payers',
              'Amount, what it is for, payment method and reference. Only if you ask for an Official Receipt (BIR Sales/Service Invoice): the registered business or company name, business address and Tax Identification Number (TIN), and the invoice number we issue',
              'Our payment provider; for an Official Receipt, you, at our main office or by message',
            ],
            [
              'People at our events',
              'Photos and videos taken during chamber events',
              'The chamber’s photographers',
            ],
            [
              'Everyone who opens the website',
              'Technical data in server logs: IP address, browser and device type, pages requested, date and time',
              'Their browser',
            ],
          ],
        ),
        p(
          'Card and e-wallet payments are entered on our payment provider’s secure page. We never see or store card numbers or wallet PINs. Please do not send government ID numbers, bank account numbers or health information in a message; we do not need them.',
        ),
        p(
          'Some of the documents an applicant uploads, and an individual’s TIN, may be sensitive personal information under the law. We collect them only because membership vetting and tax rules require them, and we protect them as described in section 6.',
        ),
      ],
    },
    {
      id: 'why-we-use-it',
      title: '3. Why we use personal data',
      blocks: [
        p('We use personal data only for the purposes below, each tied to a lawful basis under Sections 12 and 13 of the Data Privacy Act.'),
        table(
          ['Purpose', 'Lawful basis'],
          [
            ['Reply to an inquiry', 'Your consent, given by ticking the box on the contact form'],
            ['Evaluate a membership application and verify the business documents', 'Your consent, given on the application form, and steps you asked us to take before membership'],
            [
              'Run your membership: the Member Portal, dues and renewals, member rates, members-only events and files, certificates and the digital member ID',
              'Our membership agreement with you',
            ],
            ['Publish your business in the Members Directory', 'Our membership agreement; you control what the listing shows and can edit it at any time'],
            ['Register you for an event, issue tickets, check you in at the door and send event notices', 'Our agreement with you as a registrant'],
            ['Record payments and issue Acknowledgement Receipts', 'Our agreement with you'],
            ['Issue a BIR Sales/Service Invoice when you ask for one, and keep it for audit', 'Compliance with tax laws and regulations [confirm the basis for TINs with counsel]'],
            ['Keep accounting records and answer lawful requests from authorities', 'Compliance with a legal obligation'],
            [
              'Share photos and short reports of chamber events on the website, in the Gallery and in news posts',
              'Our legitimate interest in reporting on the chamber’s activities, which does not override your rights; ask us and we will take down a photo of you',
            ],
            ['Keep the website secure, prevent abuse and fix faults using server logs', 'Our legitimate interests, which do not override your rights'],
          ],
        ),
        p(
          `We do not sell personal data, we do not use it for advertising, and we do not make decisions about people by automated means. We send you news about other chamber programs only if you agree. You may withdraw your consent at any time by emailing ${EMAIL}; this does not affect what we did before.`,
        ),
      ],
    },
    {
      id: 'sharing',
      title: '4. Who we share it with',
      blocks: [
        p(
          'Within the chamber, only the Secretariat and the officers whose work needs it can see your data. The details you give us for an Official Receipt, including the TIN, are handled only by the Secretariat and the Treasurer. We also use service providers who handle data for us, only on our instructions:',
        ),
        list(
          ['Database and file storage.', 'Supabase stores the website’s records and uploaded files, in its Singapore region.'],
          ['Website images.', 'Cloudflare R2 stores and serves the photos published on the website.'],
          ['Payments.', 'PayMongo processes all payments: cards, e-wallets, QR Ph and online banking.'],
          ['Email delivery.', '[Name of the email provider] sends confirmations, tickets, receipts and notices.'],
          ['Website hosting.', '[Name of the hosting provider] runs the website and the API.'],
        ),
        p(
          'Some providers run servers outside the Philippines, so your data may be processed abroad. We use providers that give contractual commitments to protect it, and we remain responsible for it.',
        ),
        p(
          'What a member publishes in the Members Directory, and the names and positions of officers, are public on the website by design. We give data to the Bureau of Internal Revenue, a court, the NPC or another authority only when the law requires it. [Confirm whether member records are shared with the Philippine Chamber of Commerce and Industry national office, and add it here if so.] We share nothing else.',
        ),
      ],
    },
    {
      id: 'retention',
      title: '5. How long we keep it',
      blocks: [
        p('We keep personal data only as long as the purpose needs, then delete it or make it anonymous.'),
        table(
          ['Data', 'How long'],
          [
            ['Inquiries', '[12 months] after the last reply'],
            ['Applications that are not approved, with their documents', '[12 months] after the decision'],
            ['Member account, application documents and membership history', 'While you are a member, and [3 years] after your membership lapses or ends'],
            ['Directory listing', 'Removed from the website when your membership is no longer active; deleted with the account'],
            ['Event registrations, tickets and check-in records', '[2 years] after the event'],
            ['Payment records and invoice details, including the TIN', 'For the period the BIR and accounting rules require [confirm with the chamber’s accountant], then securely deleted or anonymized'],
            ['Event photos published on the website', 'Until removed by the chamber, or on your request'],
            ['Server logs', '[30 days]'],
          ],
        ),
      ],
    },
    {
      id: 'security',
      title: '6. Security and data breaches',
      blocks: [
        p('We protect personal data with reasonable organizational, physical and technical measures:'),
        list(
          'every page, sign-in and payment uses HTTPS,',
          'passwords are stored only as one-way hashes, never in plain text,',
          'uploaded application documents are kept in private storage and opened only through short-lived links by the Secretariat,',
          'the details given for an Official Receipt, including the TIN, are not entered on the website; they stay with the chamber’s accounting records,',
          'Secretariat accounts are personal, and staff get only the access their work needs and are bound to keep data confidential, and',
          'changes to a member’s login email take effect only after the Secretariat approves them, and both addresses are told.',
        ),
        p(
          'No system is completely secure. If a breach puts personal data at risk of serious harm, we notify the NPC and the people affected within 72 hours of knowing about it, as NPC rules require.',
        ),
      ],
    },
    {
      id: 'your-rights',
      title: '7. Your rights',
      blocks: [
        p('Under the Data Privacy Act you have the right to:'),
        list(
          'be informed about how your data is used (this policy),',
          'access the personal data we hold about you,',
          'correct data that is wrong or out of date (members can edit their name and directory listing in the Member Portal themselves),',
          'object to how your data is used, and withdraw your consent,',
          'ask us to suspend, block, remove or destroy data that is incomplete, outdated, false, unlawfully obtained or no longer needed,',
          'receive a copy of your data in a common format where the law gives you that right,',
          'claim compensation for damage caused by inaccurate, unlawful or unauthorized use of your data, and',
          'file a complaint with the National Privacy Commission at privacy.gov.ph.',
        ),
        p(
          `To use a right, email ${EMAIL}. We may ask you to prove who you are before we act, to protect your data. We aim to reply within [15 working days] and do not charge a fee unless the law allows it. Some records, such as invoices, must be kept for the period the law requires even if you ask us to delete them.`,
        ),
      ],
    },
    {
      id: 'other',
      title: '8. Cookies, children, changes and contact',
      blocks: [
        p(
          'Cookies. This website does not use advertising or analytics cookies. When you sign in to the Member Portal, your browser keeps a sign-in token that is strictly necessary to keep you signed in; it is removed when you log out. If we add analytics later, we will update this policy and ask for your consent where the law requires it.',
        ),
        p('Children. Membership and online payments are for businesses and adults. We do not knowingly collect data from children through this website. If you think a child sent us data, email us and we will delete it.'),
        p('Changes. We may update this policy. The date at the top shows the latest version. For a material change we will email our members or show a notice on the website before it takes effect.'),
        p(`Contact. For privacy questions or requests, write to our Data Protection Officer at ${EMAIL}, or by post to ${ORG}, ${ADDRESS}.`),
      ],
    },
  ],
};

/* ── Terms of Use ────────────────────────────────────── */

export const termsOfUse: LegalDocument = {
  title: 'Terms and Conditions',
  updated: UPDATED,
  intro: `The rules for using the ${siteConfig.shortName} website, the Member Portal, event registration and online payments.`,
  sections: [
    {
      id: 'agreement',
      title: '1. Agreement and who we are',
      blocks: [
        p(
          `These Terms and Conditions are the agreement between ${ORG} ("the chamber", "we", "us"), ${ADDRESS}, and anyone who uses this website ("you"). They cover the public website, the Members Directory, the Member Portal, event registration and tickets, and payments made through the website.`,
        ),
        p(
          'You accept these Terms by submitting a form, registering for an event, paying through the website or signing in to the Member Portal. Under the Electronic Commerce Act (RA 8792) an agreement accepted electronically is as valid as a signed one. If you act for a business, you confirm you may bind it. Our Privacy Policy explains how we handle personal data and forms part of these Terms. Membership is also governed by the chamber’s By-Laws, which prevail if they conflict with these Terms.',
        ),
      ],
    },
    {
      id: 'membership',
      title: '2. Membership applications and dues',
      blocks: [
        list(
          ['Vetting first.', 'You apply online with your business documents. The Secretariat reviews the application and may approve or decline it. You pay nothing until it is approved.'],
          ['Activation.', 'Once approved, you receive a payment link. Membership becomes active when the annual dues are paid online, and is valid until the date shown in the Member Portal.'],
          ['True information.', 'Everything you submit must be true and current. We may suspend or end a membership obtained with false information or documents.'],
          ['Renewal.', 'Dues are paid yearly from the Member Portal. If membership lapses, member rates, members-only events and files and the directory listing are no longer available until it is renewed.'],
          ['Refunds.', 'Membership dues are not refundable once the membership is activated [confirm the chamber’s refund rule].'],
        ),
      ],
    },
    {
      id: 'accounts',
      title: '3. Member Portal accounts',
      blocks: [
        p(
          'You set your password when you pay your first dues. Keep it secret and do not share your login. You may change your name in the Member Portal; a new login email takes effect only after the Secretariat approves it. Tell us at once if you think someone else has used your account. We may reset a password or sign out a session if we think an account is at risk.',
        ),
      ],
    },
    {
      id: 'directory',
      title: '4. Members Directory listings',
      blocks: [
        p(
          'Active members are listed in the Members Directory. You decide what your listing shows and you are responsible for it: it must be true, current, not misleading and lawful, and you must have the right to publish your logo and photos. You give the chamber a non-exclusive license to display, resize and publish that content on the website while you are a member.',
        ),
        p('We may hide or edit a listing that breaks these Terms or the law, and we will tell you when we can. A listing is not an endorsement by the chamber of the member’s products or services.'),
      ],
    },
    {
      id: 'events',
      title: '5. Events, tickets and RSVPs',
      blocks: [
        list(
          ['Prices.', 'The price is shown on the event page. The member price applies only to signed-in, active members. Prices always come from the chamber’s records, not the browser.'],
          ['Tickets.', 'Each attendee gets a ticket with a QR code. Bring it to the door; door check-in opens 2 hours before the event starts. A ticket can be used once.'],
          ['Members-only events.', 'Only active members can see and RSVP to them. Answering “attending” reserves one free seat and a ticket; please change your answer if you can no longer come.'],
          ['Changes by attendees.', 'To change the name on a ticket, contact the Secretariat. [State whether tickets can be transferred.]'],
          ['Cancellations and refunds.', '[State the chamber’s rule, for example: refunds on request until 3 days before the event; no refund after that or for no-shows.] If the chamber cancels an event, ticket holders are emailed and refunds are handled by the Treasurer.'],
          ['Changes by the chamber.', 'We may change the date, time, venue, speakers or programme when needed and will tell registrants.'],
          ['Photos.', 'Photos and videos are taken at chamber events and may appear on the website and in news posts. Tell the Secretariat if you would rather not appear.'],
        ),
      ],
    },
    {
      id: 'payments',
      title: '6. Payments, receipts and invoices',
      blocks: [
        list(
          ['Methods.', 'All payments are made online (GCash, Maya, QR Ph, card or online banking) through our payment provider. We do not accept bank deposits or checks.'],
          ['Acknowledgement Receipt.', 'After paying you get a system-generated Acknowledgement Receipt. It confirms your payment but is not a BIR Official Receipt or Sales/Service Invoice.'],
          ['Official Receipt (BIR Sales/Service Invoice).', 'If you want one, go to our main office or message us (the contact details are on your Acknowledgement Receipt), and give your registered business name, address and TIN. The Treasurer issues a BIR-compliant invoice and its number appears on your Acknowledgement Receipt. Check these details carefully; an invoice cannot be reissued for a different taxpayer once recorded [confirm with the chamber’s accountant].'],
          ['Prices and VAT.', 'Amounts are in Philippine pesos. [State whether prices include VAT.]'],
        ),
      ],
    },
    {
      id: 'acceptable-use',
      title: '7. Acceptable use',
      blocks: [
        p('Do not use the website to:'),
        list(
          'break any law, including the Cybercrime Prevention Act (RA 10175),',
          'give false information, impersonate someone or register in another person’s name without their permission,',
          'share members-only files, event details or tickets with people who are not entitled to them,',
          'infringe copyright, trademarks or other rights (Intellectual Property Code, RA 8293),',
          'post unlawful, hateful, threatening or obscene material, or send spam to members using the directory,',
          'upload malware, attack or overload the website, or scrape the Members Directory, or',
          'try to reach another member’s account or the Secretariat’s admin area.',
        ),
        p('If you break this section we may remove content, cancel tickets, suspend a Member Portal account, and report unlawful acts to the authorities.'),
      ],
    },
    {
      id: 'ip',
      title: '8. Intellectual property',
      blocks: [
        p(
          'The chamber’s name, seal and logo, and the text, photos and design of this website belong to the chamber or its licensors. You may share links and quote short parts with credit, but you may not copy, sell or reuse them otherwise without our written permission. Members keep ownership of the content they publish in their listings (section 4). Downloadable resources are for your own use unless the file says otherwise.',
        ),
      ],
    },
    {
      id: 'liability',
      title: '9. Third-party links, disclaimers and liability',
      blocks: [
        p(
          'The website links to affiliates, partners and members’ own websites. We are not responsible for their content or practices. Information on this website is given in good faith for general guidance; it is not legal, tax or business advice. We work to keep the website available and correct but do not guarantee it will always be available or free of errors.',
        ),
        p(
          'As far as the law allows, we are not liable for indirect or consequential loss, or for dealings between members, or between members and other people. Our total liability for a claim about a payment made through the website is limited to the amount of that payment [confirm with counsel]. Nothing in these Terms limits liability that the law does not allow to be limited, such as for fraud, gross negligence or willful misconduct.',
        ),
      ],
    },
    {
      id: 'general',
      title: '10. Changes, governing law and contact',
      blocks: [
        p(
          'Changes. We may update these Terms. The date at the top shows the latest version; for a material change we will email members or show a notice on the website before it takes effect. If you keep using the website after that, you accept the change.',
        ),
        p('General. If a part of these Terms is found invalid, the rest stays in force. Failing to enforce a right is not giving it up.'),
        p(
          'Governing law and disputes. These Terms are governed by the laws of the Republic of the Philippines. We will first try to settle any dispute by talking, for [30 days]. If that fails, the courts of [Marikina City] have exclusive jurisdiction.',
        ),
        p(`Contact. ${ORG}, ${ADDRESS}. Email ${EMAIL}.`),
      ],
    },
  ],
};
