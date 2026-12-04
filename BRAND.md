# PCCI New Marikina — Brand Identity (v4, "The Current")

v4 gives the site real energy and personality while staying credible for
business owners. The energy comes from bold colour, big confident type and
scroll motion — never from doodles, stickers, puns or cartoon shapes (the
reason v1 was rejected).

## Brand idea — The Current

Marikina grew along its river; the chamber keeps business moving. Commerce
flows like a current: steady, connected, forward. On the site this is one
continuous line that changes shape as you scroll, every shape taken from the
seal: **river → gear (industry) → shoe stitch (craft) → rising chart (growth)**.

- **Line:** Where Marikina does business. · **Headline:** Marikina means business.
- **Signature (theirs):** *Mas matatag na negosyo. Mas progresibong Marikina.*

| We are | We are not |
|---|---|
| Confident — bold colour, big clear headlines | Cartoonish, cute, sticker-like |
| Civic — proud of Marikina, rooted in the seal | Generic corporate template |
| Enterprising — action-first, fast to use | Busy, noisy, over-animated |
| Welcoming — micro to large | Exclusive or bureaucratic |

Voice: business English, short sentences, verbs first. Filipino only as signature lines.

## Palette

| Token | Name | Hex | Use |
|---|---|---|---|
| `night` (`navy-900`) | Night River | `#0A0F2E` | Hero, footer, dark bands |
| `cobalt` (`royal-600`) | Seal Cobalt | `#2645F5` | Colour fields, links, the brand colour |
| `cobalt-deep` | Cobalt Deep | `#1A30C4` | Hover, cobalt text on light |
| `gold-400` | Sun Gold | `#FFC42E` | Primary buttons, The Current on dark |
| `jade` | Riverbank Jade | `#12B886` | Growth moments, success |
| `coral` | Brick Coral | `#FF5B3A` | Sparks only: dots, "live", underline |
| `paper` | Ledger Paper | `#F7F3EA` | Main background |
| `surface` | Paper Deep | `#EFE9DC` | Alternate sections |
| `mist` (`royal-50`) | Cobalt Mist | `#E4E9FF` | Tinted chips/bands |
| `ink` / `slate` | Ink / Slate | `#121530` / `#585E78` | Text |
| `line` | Rule | `#E2DCCD` | Ledger rules |
| `maroon-700` | Seal Maroon | `#B42332` | Errors only |

Rules: ~60/30/10 (Paper + Night / Cobalt / Gold-Jade-Coral). Text on Gold,
Jade or Coral is always Night; never white on Coral. Gold on Cobalt only for
large type and graphics. Legacy token names are re-pointed at this palette.

## Typography (self-hosted)

- **Bricolage Grotesque** (variable, weight + optical size) — headlines, numbers.
- **Plus Jakarta Sans** (variable) — body, forms, UI.

## Brand devices

1. **The Current** — `shared/components/CurrentLine.tsx` (shapes in `utils/morph.ts`).
2. **Ledger rules** — ruled, numbered lists instead of boxes.
3. **River-cut photos** — `RiverCutImage.tsx`: curved crop that deepens on scroll.
4. **Ticket stubs / index cards** — events and members.
5. **The seal** — official logo, never altered, always on a white disc.

## Rules learned from client feedback

- **No mini headers.** Never put a small uppercase label above a title ("01 — Start here", "Members directory", "Est. 2013"). Titles stand on their own; category tags become chips inside cards.
- **No gradient or spotlight backgrounds.** Colour comes from flat brand fields (Night, Cobalt, Gold, Paper) only.
- **Photos first.** Real community photos (events, outreach, members at work) make the site feel human. Every event card, the home "in person" section and the gallery take photos from the data, so new photos appear without design changes. All photos are `.webp` and lazy-loaded.

## Motion

Things flow in along The Current; one morphing element per screen; nothing
loops for attention; identical on desktop, tablet and mobile. With Reduce
Motion on, lines appear already drawn and nothing morphs.
