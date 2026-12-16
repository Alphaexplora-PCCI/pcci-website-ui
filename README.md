# PCCI New Marikina, Website (frontend)

React 19 · TypeScript · Vite · Tailwind CSS v4 · Motion · Lenis · React Router · qrcode.
Brand identity and design tokens: see [`BRAND.md`](./BRAND.md) (v4 "The Current", Night, Cobalt, Gold on Ledger Paper; Bricolage Grotesque + Plus Jakarta Sans).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

The site reads and writes real data through the PCCI API (`pcci-backend-v1`). Start the API first
(`npm run dev` in `pcci-backend-v1`, see its README), then the website. The API address defaults to
`http://localhost:4000/api/v1`; to use another one, copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL`.

Scope of this build: **public site + Member Portal + Admin (Secretariat) panel**, connected to the API.

## Routes

| Route | Feature | What it does |
|---|---|---|
| `/` | `home` | Hero, stats, quick actions, featured events, about snapshot, affiliates strip, featured members, latest news, join CTA |
| `/about` | `about` | Overview, mission & vision, pillars, board & officers (`#leadership`), committees, the seal, timeline, supporters |
| `/news`, `/news/:slug` | `news` | Advocacy & news, filterable list and article page |
| `/resources` | `resources` | Download center, public files + members-only files (requires an ACTIVE login) |
| `/gallery` | `gallery` | Media gallery, albums with a viewer |
| `/contact` | `contact` | Contact details, map, inquiry form |
| `/members`, `/members/:slug` | `members` | Members directory (search, industry, barangay, B2B/B2C filters) + member profile |
| `/affiliates` | `affiliates` | Affiliates & partners, partnership role and what members get |
| `/events`, `/events/:slug` | `events` | Upcoming / past **public** events, event detail, registration drawer (member vs guest rate, group registration, payment, QR e-tickets). A **members-only** event's page opens only for active members (others are asked to log in) and shows an RSVP card instead; venue, agenda and guidelines appear after "Attending" |
| `/join` | `join` | Vetting-first membership application: contact + business + tier → DTI/SEC, Mayor's Permit, BIR 2303 uploads → RA 10173 consent → `PENDING_REVIEW` (no payment at application) |
| `/pay/:token` | `join` | Payment link sent after approval (`APPROVED_FOR_PAYMENT` → `ACTIVE`) |
| `/login` | `auth` | Member login (email + the password chosen when paying the first dues) |
| `/portal/*` | `portal` | Member Portal: overview, membership (renew, certificate, digital ID), business profile editor, events & tickets (members-only invitations with RSVP, QR tickets, add to Google / Apple calendar, directions, "today" reminder, certificates), payments & receipts |
| `/admin/*` | `admin` | Secretariat panel (one admin role), UI modelled on the ROG CMS admin: dashboard widgets, applications (`/admin/applications/:id` review page), payments & ORs, members, **Events** (`/admin/events`: Upcoming / Drafts / Completed / Cancelled / Archived tabs, public vs members-only filter; 6-phase wizard starting with the event type; per event: overview analytics and actions, publish, pause registration, remind, mark completed, cancel, duplicate, archive, RSVP manager, registrations with correct / cancel / CSV, door check-in), and **Manage content**, a Sections hub (`/admin/content`) with News, Resources, Gallery, Officers, Affiliates (list + 2-phase wizard) |

## Logins

**Admin (`/admin`):** the account created by `npm run db:seed` in `pcci-backend-v1`, `SEED_ADMIN_EMAIL` /
`SEED_ADMIN_PASSWORD` from that project's `.env`.

**Member Portal (`/login`):** a new member chooses a password on the payment page (`/pay/:token`) they reach
from the approval email. The seeded sample members use `SEED_MEMBER_PASSWORD`:

| Email | State |
|---|---|
| `juan@sapateroatelier.ph` | ACTIVE, renewal due soon |
| `rick@gearlinefab.ph` | ACTIVE |
| `maria@riverbankroasters.ph` | APPROVED_FOR_PAYMENT, payment link `/pay/demo-approved` |
| `ana@tumanatextile.ph` | PENDING_REVIEW |
| `carlo@malandaymetal.ph` | EXPIRED |

Logins are JWTs from the API, kept in `localStorage` (`pcci.member.token`, `pcci.admin.token`). An expired
token signs the person out. Everything else, payments, registrations, profile edits, admin actions, is saved
in the database, so a change made in the admin panel shows on the website and in the Member Portal for everyone.

### Admin panel

The public navbar and footer are hidden inside `/admin`, and the admin code is a separate lazy chunk the public site never loads.
The admin UI keeps the ROG CMS page structure (sidebar, tables, phased wizards) but is styled as a quiet office register: paper and ink with one blue for links, one typeface throughout, IBM Plex Sans (self-hosted, loaded only by the admin chunk), thin rules instead of cards, and text actions instead of icon buttons. It follows the computer's light/dark setting. Colours are `adm-*` tokens in `index.css`, scoped to `.admin-ui`.
QR check-in uses the camera where the browser supports `BarcodeDetector` (Chrome/Edge on Android, desktop Chrome); elsewhere staff type the ticket code.

## MVVM structure

```
src/
├── main.tsx / App.tsx / index.css     # bootstrap, lazy routes, design tokens, print CSS
├── shared/
│   ├── models/        # MODEL, types.ts, http.ts (API client), apiService.ts + adminService.ts, content/ (fixed site text)
│   ├── hooks/         # useAsyncResource, useInfiniteList, useDebouncedValue, useInView, useSession, useCheckout…
│   ├── utils/         # format, validation, qr, morph path generators, motion presets
│   └── components/    # Navbar, Footer, PageHeader, PaymentPicker, CheckoutPanel, TicketCard, Modal…
└── features/<tab>/
    ├── viewModels/use<Feature>ViewModel.ts   # VIEWMODEL, state + actions
    └── views/<Feature>.tsx + <Section>.tsx   # VIEW, page container + sections
```

Follows the house standard `mvvm-structure.md`. Rules: Views never import `apiService`, they get data from their ViewModel.
Page containers only compose sections. Anything used by 2+ features lives in `shared/`.
Shared hooks with business logic (`useCheckout`, `useDuesPayment`, `useRegistrantForm`) are called only inside ViewModels; views only receive their types.

### Project-specific deviation (recorded here, as the standard requires)

- **Read-only pages** (Home, About, News…): each section calls its feature's ViewModel itself. Reads are cached in `apiService` (`cached()` / `invalidateCache()`), so data loads once per page.
- **Interactive pages** (directory filters, events tabs + registration drawer, join form, payment link, Member Portal): the page container creates **one** ViewModel instance and passes it to its sections. Calling the hook in each section would create separate copies of the state (filters would stop matching results).

## Data loading (lazy, just in time)

Every screen fetches only what it shows, only when it is shown:

- **Lists load in batches as you scroll.** `useInfiniteList` (in the ViewModel) asks the API for one batch (cursor pagination: events 9, news 9, members 12, gallery 9, resources 10, admin tables 25). `<LoadMoreSentinel list={vm.more} />` under the list asks for the next batch when the visitor nears the end, and only then. It also has a "Show more" button for keyboard users and a "Try again" if a batch fails.
- **Filters, search and counts run on the server.** Changing a tab, filter or search starts the list again from the first batch; typing is debounced (`useDebouncedValue`, 300 ms). Tab counts and totals come from small summary endpoints instead of downloading every row.
- **Sections load when scrolled into view.** Home sections mount, and so fetch, only when scrolled near (`WhenVisible`), each with its own small ViewModel. About › Leadership, the supporters poster, and "related" articles and members pass `inView` (from the view hook `useInView`) to their ViewModel, which keeps the request off (`enabled: false`) until then.
- **One item, not the whole list.** Detail and edit screens fetch just that item (`/events/:slug`, `/admin/events/:id`, `/admin/content/:kind/:id`). The admin dashboard is one request computed by the API.
- **Requests are cancelled when nobody needs the answer.** Every fetch gets an `AbortSignal`; leaving a screen or changing a filter aborts the old request.
- **Exports fetch everything only on demand.** The CSV buttons page through the whole list when pressed.

**While something loads, the screen shows a skeleton, not a spinner.** Grey shapes in the layout of the content that is coming (cards, ledger rows, table rows under the real table header, the dashboard's figures and panels) with a soft shimmer, LinkedIn-style. Shared pieces live in `shared/components/Skeleton.tsx` (`Skel`, `EventGridSkeleton`, `LedgerSkeleton`, `ArticleRowsSkeleton`, `PageSkeleton`, `AdminShellSkeleton`…); the admin ones (`TableSkeleton`, `DashboardSkeleton`, `FormSkeleton`, `ResultsSkeleton`) are in `adminUi.tsx`. Counts that aren't known yet show a small grey block instead of "0". The shimmer is the `.skel` class in `index.css`; it follows the admin's light/dark colours and stops for people who turn on reduced motion.

`useInView` is a view-level UI hook (it watches an element), so views may call it; everything that touches data stays in the ViewModel.

## Performance

- No CDNs: fonts are self-hosted (`@fontsource-variable/*`), icons are tree-shaken SVG (`lucide-react`), brand shapes are inline SVG.
- Photos are `.webp`; below-the-fold images use `loading="lazy"` + `decoding="async"`.
- Pages are lazy-loaded per route; home sections below the first screen load only when scrolled near (`WhenVisible`), and so does their data (see above).
- `vercel.json`: hashed `/assets/*` cached for a year (immutable), `/images/*` for 30 days, `index.html` always revalidated, SPA rewrite for deep links.
- Shared member links: `vercel.json` sends `/members/:slug` to the Vercel Function `api/member-page.ts`, which returns the normal page with the member's link-preview tags, so Messenger, Viber, WhatsApp and Facebook show the member's card. `/og/*` (the card picture) goes to the API. If the design of the card changes, raise `CARD_DESIGN` in `src/shared/utils/cardVersion.ts` and `api/member-page.ts`, and `CARD_VERSION` in the API.

## Placeholder content (replace before launch)

Everything flagged `isPlaceholder` is shown with a "Sample" badge. In the database (edit in the admin panel):
members, affiliates, events, officers, news samples, resources and membership tier amounts. In
`shared/models/content/*` (fixed text, edit the file): committees, stats, bank account details and
mission/vision wording. `shared/models/mock*` are retired and can be deleted.
Real data used: name, founding year (2013), office (Legislative Building, Marikina City Hall),
email (pccimarikinaorg@gmail.com), and the past events from the chamber's posters.
Unknown dates display "Date to be confirmed".

## Payments

Payments are taken by the API in the same call as the registration or dues payment, and the API
works out the amount. Every payment is online (GCash, Maya, QR Ph, cards, online banking) through
PayMongo; for now that is a stub and payments are recorded as `PAID`. Bank deposit / check payments
were removed. Every payment produces a printable Acknowledgement Receipt. The website collects no
invoice details: the receipt tells payers who want an OR (BIR Sales/Service Invoice) to go to the main
office or message the chamber, and the Secretariat records the OR number in Admin › Payments & ORs.

The real PayMongo calls must live in the Node.js backend:
the browser only receives a hosted checkout URL, and a webhook confirms payment.
