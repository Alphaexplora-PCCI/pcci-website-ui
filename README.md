# PCCI New Marikina — Website (frontend)

React 19 · TypeScript · Vite · Tailwind CSS v4 · Motion · Lenis · React Router · qrcode.
Brand identity and design tokens: see [`BRAND.md`](./BRAND.md) (v4 "The Current" — Night, Cobalt, Gold on Ledger Paper; Bricolage Grotesque + Plus Jakarta Sans).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

Set `VITE_API_BASE_URL` in `.env.local` once the Node.js API exists.

Scope of this build: **public site + Member Portal + Admin (Secretariat) panel UI**, running on mock data.
The Node.js API comes next.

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
| `/admin/*` | `admin` | Secretariat panel (one admin role): dashboard, applications (document check → approve with payment link / decline with reason), payments & ORs (verify deposits, record OR numbers, CSV), members (renewal reminders, feature on home, add to directory, CSV), events (attendees + CSV, QR / code check-in, create & edit), website content (news, resources, gallery, officers, affiliates) |

## Demo accounts (mock login)

Any password with 4+ characters works, or use the buttons on `/login` (they also reset the demo data).

| Email | State |
|---|---|
| `juan@sapateroatelier.ph` | ACTIVE, renewal due soon |
| `maria@riverbankroasters.ph` | APPROVED_FOR_PAYMENT — payment link `/pay/demo-approved` |
| `ana@tumanatextile.ph` | PENDING_REVIEW |
| `carlo@malandaymetal.ph` | EXPIRED |

Demo changes (payments, profile edits, registrations, admin actions) persist in `localStorage` (`pcci.mockdb.v3`).
The admin panel and the public site share this mock database, so an approved application, a verified deposit,
a new event or an edited article shows on the website and in the Member Portal right away.

### Admin demo login

Open `/admin` and sign in with `admin@pccinewmarikina.ph` and any password of 4+ characters (or click "Fill in the demo login").
The public navbar and footer are hidden inside `/admin`, and the admin code is a separate lazy chunk the public site never loads.
QR check-in uses the camera where the browser supports `BarcodeDetector` (Chrome/Edge on Android, desktop Chrome); elsewhere staff type the ticket code.

## MVVM structure

```
src/
├── main.tsx / App.tsx / index.css     # bootstrap, lazy routes, design tokens, print CSS
├── shared/
│   ├── models/        # MODEL — types.ts, apiService.ts + adminService.ts (async, swappable), mockDb.ts, mock/*.ts (+ mockData.ts barrel)
│   ├── hooks/         # useAsyncResource, useSession, useCheckout, useDuesPayment, useRegistrantForm…
│   ├── utils/         # format, validation, qr, morph path generators, motion presets
│   └── components/    # Navbar, Footer, PageHeader, PaymentPicker, CheckoutPanel, TicketCard, Modal…
└── features/<tab>/
    ├── viewModels/use<Feature>ViewModel.ts   # VIEWMODEL — state + actions
    └── views/<Feature>.tsx + <Section>.tsx   # VIEW — page container + sections
```

Follows the house standard `mvvm-structure.md`. Rules: Views never import `apiService` — they get data from their ViewModel.
Page containers only compose sections. Anything used by 2+ features lives in `shared/`.
Shared hooks with business logic (`useCheckout`, `useDuesPayment`, `useRegistrantForm`) are called only inside ViewModels; views only receive their types.

### Project-specific deviation (recorded here, as the standard requires)

- **Read-only pages** (Home, About, News…): each section calls its feature's ViewModel itself. Reads are cached in `apiService` (`cached()` / `invalidateCache()`), so data loads once per page.
- **Interactive pages** (directory filters, events tabs + registration drawer, join form, payment link, Member Portal): the page container creates **one** ViewModel instance and passes it to its sections. Calling the hook in each section would create separate copies of the state (filters would stop matching results).

## Performance

- No CDNs: fonts are self-hosted (`@fontsource-variable/*`), icons are tree-shaken SVG (`lucide-react`), brand shapes are inline SVG.
- Photos are `.webp`; below-the-fold images use `loading="lazy"` + `decoding="async"`.
- Pages are lazy-loaded per route; home sections below the first screen load only when scrolled near (`WhenVisible`).
- `vercel.json`: hashed `/assets/*` cached for a year (immutable), `/images/*` for 30 days, `index.html` always revalidated, SPA rewrite for deep links.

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
