# PCCI New Marikina — Website (frontend)

React 19 · TypeScript · Vite · Tailwind CSS v4 · Motion · Lenis · React Router · qrcode.
Brand identity and design tokens: see [`BRAND.md`](./BRAND.md) ("Built for Business" — navy, gold, Plus Jakarta Sans).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

Set `VITE_API_BASE_URL` in `.env.local` once the Node.js API exists.

Scope of this build: **public site + Member Portal UI**, running on mock data.
The Admin / Secretariat backend and the Node.js API come next.

## Routes

| Route | Feature | What it does |
|---|---|---|
| `/` | `home` | Hero, stats, quick actions, featured events, about snapshot, affiliates strip, featured members, latest news, join CTA |
| `/about` | `about` | Overview, mission & vision, pillars, board & officers (`#leadership`), committees, the seal, timeline, supporters |
| `/news`, `/news/:slug` | `news` | Advocacy & news — filterable list and article page |
| `/resources` | `resources` | Download center — public files + members-only files (requires an ACTIVE login) |
| `/gallery` | `gallery` | Media gallery — albums with a viewer |
| `/contact` | `contact` | Contact details, map, inquiry form |
| `/members`, `/members/:slug` | `members` | Members directory (search, industry, barangay, B2B/B2C filters) + member profile |
| `/affiliates` | `affiliates` | Affiliates & partners — partnership role and what members get |
| `/events`, `/events/:slug` | `events` | Upcoming / past events, event detail, registration drawer (member vs guest rate, group registration, payment, QR e-tickets) |
| `/join` | `join` | Vetting-first membership application: contact + business + tier → DTI/SEC, Mayor's Permit, BIR 2303 uploads → RA 10173 consent → `PENDING_REVIEW` (no payment at application) |
| `/pay/:token` | `join` | Payment link sent after approval (`APPROVED_FOR_PAYMENT` → `ACTIVE`) |
| `/login` | `auth` | Member login (mock) with one-click demo accounts |
| `/portal/*` | `portal` | Member Portal: overview, membership (renew, certificate, digital ID), business profile editor, my events (QR tickets, certificates), payments & receipts |

## Demo accounts (mock login)

Any password with 4+ characters works, or use the buttons on `/login` (they also reset the demo data).

| Email | State |
|---|---|
| `juan@sapateroatelier.ph` | ACTIVE, renewal due soon |
| `maria@riverbankroasters.ph` | APPROVED_FOR_PAYMENT — payment link `/pay/demo-approved` |
| `ana@tumanatextile.ph` | PENDING_REVIEW |
| `carlo@malandaymetal.ph` | EXPIRED |

Demo changes (payments, profile edits, registrations) persist in `localStorage` (`pcci.mockdb.v1`).

## MVVM structure

```
src/
├── main.tsx / App.tsx / index.css     # bootstrap, lazy routes, design tokens, print CSS
├── shared/
│   ├── models/        # MODEL — types.ts, apiService.ts (async, swappable), mock/*.ts (+ mockData.ts barrel)
│   ├── hooks/         # useAsyncResource, useSession, useCheckout, useDuesPayment, useRegistrantForm…
│   ├── utils/         # format, validation, qr, morph path generators, motion presets
│   └── components/    # Navbar, Footer, PageHeader, PaymentPicker, CheckoutPanel, TicketCard, Modal…
└── features/<tab>/
    ├── viewModels/use<Feature>ViewModel.ts   # VIEWMODEL — state + actions
    └── views/<Feature>.tsx + <Section>.tsx   # VIEW — page container + sections
```

Rules: Views never import `apiService` — they get data from their ViewModel.
Page containers only compose sections. Anything used by 2+ features lives in `shared/`.

## Placeholder content (replace before launch)

Everything flagged `isPlaceholder` in `shared/models/mock/*` is shown with a "Sample" badge:
members, affiliates, upcoming events, officers & committees, news samples, resources,
stats, membership tier amounts, bank account details, and mission/vision wording.
Real data used: name, founding year (2013), office (Legislative Building, Marikina City Hall),
email (pccimarikinaorg@gmail.com), and the past events from the chamber's posters.
Unknown dates display "Date to be confirmed".

## Payments

`processPayment` in `apiService.ts` is a stub. Online methods (GCash, Maya, QR Ph, cards,
online banking) resolve as `PAID`; manual bank deposit/check requires a proof upload and
resolves as `PENDING_VERIFICATION`. Every payment collects Official Receipt details
(registered business name, address, TIN) and produces a printable provisional receipt.

The real gateway calls (PayMongo / Xendit / Dragonpay) must live in the Node.js backend:
the browser only receives a hosted checkout URL, and a webhook confirms payment.
