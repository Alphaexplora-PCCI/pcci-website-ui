# PCCI New Marikina — Website (frontend)

React 19 · TypeScript · Vite · Tailwind CSS v4 · Motion · Lenis · React Router.
Brand identity and design tokens: see [`BRAND.md`](./BRAND.md).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

Set `VITE_API_BASE_URL` in `.env.local` once the Node.js API exists.

## Pages (one feature folder per navbar tab)

| Route | Feature | What it does |
|---|---|---|
| `/` | `features/home` | Informational landing page |
| `/about` | `features/about` | About the chamber, the seal, timeline, board (placeholder) |
| `/members` | `features/members` | Members directory — **placeholder data** |
| `/affiliates` | `features/affiliates` | Affiliates directory — **placeholder data** |
| `/events` | `features/events` | Events + event registration (+ payment step for paid events) |
| `/join` | `features/join` | Member registration: First name, Last name, Contact number, Email → dues payment |

## MVVM structure

```
src/
├── main.tsx / App.tsx / index.css     # bootstrap, lazy routes, design tokens
├── shared/
│   ├── models/        # MODEL — types.ts, apiService.ts (async, swappable), mockData.ts
│   ├── hooks/         # reusable hooks (useRegistrantForm, useCheckout, useSiteViewModel…)
│   ├── utils/         # pure helpers (validation, morph path generators, motion presets)
│   └── components/    # Navbar, Footer, RiverWave, MorphBlob, Gear, PaymentPicker…
└── features/<tab>/
    ├── viewModels/use<Feature>ViewModel.ts   # VIEWMODEL — state + actions
    └── views/<Feature>.tsx + <Section>.tsx   # VIEW — page container + sections
```

Rules: Views never import `apiService` — they get data from their ViewModel.
Page containers only compose sections. Anything used by 2+ features lives in `shared/`.

## Placeholder content (replace before launch)

Everything flagged `isPlaceholder: true` in `shared/models/mockData.ts`:
members, affiliates, upcoming events, board officers, and the membership dues
amount (`membershipPlan.isPlaceholderAmount`). Contact details in `siteConfig`
are `null` until confirmed. Past events, supporters and the seal come from the
chamber's own posters.

## Payments

`createCheckout` / `confirmCheckout` in `apiService.ts` are stubs shaped like a
hosted-checkout gateway (e.g. PayMongo or Xendit — GCash, Maya, cards, online
banking). The real calls must live in the Node.js backend; the browser should
only receive a checkout URL and a webhook should confirm payment.
