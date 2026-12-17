# Stack Lab

A five-screen supplement store checkout, built for the Quickeee Software Development Intern take-home:
**product listing → bag → coupons → checkout & payment → order success.**

Forty products across protein, performance, health, niche adaptogens (ashwagandha, shilajit, tongkat ali,
lion's mane, NAC, turkesterone) and food & gear. The look is a gym logbook crossed with a supplement facts
label: ruled paper, condensed type, and product packs drawn in SVG instead of stock photos.

- **Live demo:** _add the Vercel link here_
- **Walkthrough video:** _add the link here_

## Run it locally

Needs Node 22+ and pnpm 10+.

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

| Command        | What it does                                    |
| -------------- | ----------------------------------------------- |
| `pnpm dev`     | Dev server with hot reload                      |
| `pnpm test`    | Unit and flow tests (Vitest + Testing Library)  |
| `pnpm build`   | Type-check, then production build into `dist/`  |
| `pnpm preview` | Serve the production build                      |
| `pnpm check`   | Lint and format check (Biome)                   |

## Try these

Payments are mocked. Nothing is charged and no card details are stored or sent anywhere.

| To see                     | Do this                                                                 |
| -------------------------- | ----------------------------------------------------------------------- |
| A successful UPI payment   | Pick Google Pay, or type any valid UPI ID like `name@okhdfc`            |
| A failed payment + retry   | UPI ID `fail@upi`, a card ending in `0002` (`4000 0000 0000 0002`), or "Test Bank" in net banking |
| A working new card         | `4242 4242 4242 4242` (Visa), `5555 5555 5555 4444` (Mastercard), `6521 1111 1111 1110` (RuPay); any future MM/YY, any 3-digit CVV |
| A saved card               | Choose a saved card; it only asks for the CVV                           |
| Cash on delivery blocked   | Make the bag ₹5,000 or more (e.g. the 2 kg Whey Isolate 90)                    |
| Coupons                    | `FIRSTREP`, `STACK200`, `LIFT15`, `WHEY10` (protein only), `NICHE20` (niche only), `BULK750`, and the expired `DIWALI500` |

## Stack, and why

| Piece | Choice | Why |
| --- | --- | --- |
| UI | React 19 + TypeScript (strict) | Typed props and data catch mistakes before the browser does. React 19's `<title>` in components sets page titles without a library. |
| Build | Vite 8 | Instant dev server, small config. |
| Routing | TanStack Router | Type-safe routes, and sort/filter/search live in the URL as validated search params, so a filtered list can be shared or refreshed. |
| State | Zustand 5 + `persist` | A tiny store for the bag, coupon, wishlist and checkout choices. `persist` keeps the bag and coupon in `localStorage` so they survive a refresh. |
| Validation | Zod 4 | One schema per input (UPI ID, card, expiry, CVV, address, coupon code). Same schemas run in the UI and in tests. |
| Styling | Tailwind CSS 4 | Design tokens in `@theme`, custom utilities (`btn`, `chip`, `field`) with `@utility`. No component kit, so it doesn't look like a template. |
| Motion | Motion (`motion/react`) | Small touches: bag count bump, sheet transitions, the success stamp. Turns itself off for people who prefer reduced motion. |
| Tests | Vitest + Testing Library | Pricing and coupon rules are unit tested; checkout and coupon flows are tested through the real routes. |
| Lint/format | Biome | One fast tool instead of ESLint + Prettier. |

## How it's put together

```
src/
  data/          products, coupons, banks, states (the "backend")
  lib/           pure logic: pricing.ts, validation.ts, card.ts, money.ts, dates.ts
  store/         Zustand stores: bag, wishlist, checkout, orders, toast
  services/      catalogue fetch and the payment gateway (interface + mock)
  features/      screen-specific logic: listing search params, checkout payment rules
  components/    UI by area: product, bag, coupons, checkout, layout, ui
  routes/        one file per screen
  router.tsx     route tree
```

The rule I kept to: **anything that decides a number or a yes/no lives in a plain function in `lib/` or
`features/`, with tests.** Components only display it.

## Key decisions

- **One source of truth for money.** `computeTotals(lines, couponCode, now)` in `lib/pricing.ts` is the only
  place totals are worked out. The bag, coupons page, checkout and sticky pay bar all call it through
  `useTotals()`, so they can't disagree. Everything is whole rupees, so there's no floating-point drift.
- **Free delivery is judged before the coupon.** Free delivery kicks in at a ₹999 item total (after product
  discounts, before the coupon), otherwise ₹49. Applying a coupon never makes you lose free delivery, which
  felt fairer than punishing someone for using a discount.
- **Coupons:** flat or percent-with-cap, one at a time, inclusive expiry (valid all of the last day in IST).
  Category coupons only count items from that category toward the minimum. If the bag changes and a saved
  coupon stops qualifying, it isn't silently dropped: it stays, marked "not applied", with the reason
  ("Add ₹240 more to unlock").
- **Variants in the bag.** Changing size or flavour on a line that would duplicate another line merges them.
  Quantity is capped at 10.
- **Payments behind an interface.** `services/payment/types.ts` defines `PaymentGateway` (`createOrder`, `pay`).
  The app only talks to that. The mock mimics Razorpay's shape (`order_…`, `pay_…` IDs, a processing delay,
  declines). Swapping in Razorpay means one adapter: create the order on a server, open Razorpay Checkout,
  verify the signature server-side.
- **Card data never leaves the form.** The full number and CVV only exist in component state while you type.
  The gateway receives the network and last four digits. Nothing card-related is persisted.
- **No double payments.** The Pay button is disabled until the chosen method is valid and shows the exact
  amount. While paying, a locked sheet covers the page, and a ref blocks a second tap in the same frame. The
  bag is cleared the moment payment succeeds, so going back can't pay for the same order twice.
- **Accessibility basics.** Real `<label>`s, radio inputs under the chips, errors tied to fields with
  `aria-describedby`, visible focus rings, buttons at least 44px tall and chips 40px, a skip link, native `<dialog>` for sheets
  (focus trap and Esc for free), and screen-reader text for prices and ratings.
- **Responsive 360px to 1440px.** On phones the order summary is a sticky bar at the bottom with the amount
  and Pay button (full breakdown one tap away); on desktop it's a sticky side panel.

## What I'd do next

- A real backend for products and orders, and the Razorpay adapter with server-side signature checks.
- Product detail pages and real product photos.
- End-to-end tests in a real browser (Playwright) across phone and desktop sizes.
- Smaller first load: the main bundle is about 180 kB gzipped; the checkout and success screens already load
  on demand.
