> **Draft.** Rewrite this in your own words before submitting, and delete this note.

# Thought process

## How I read the brief

The brief is really about one thing: money that's always right, on every screen, while someone changes their
mind. A shopper adds whey, changes the flavour, bumps the quantity, applies a coupon, removes an item, comes
back after a refresh, and the numbers on the bag, the coupons page and the checkout have to agree every time.
So I started with the rules, not the screens.

## Order I built it in

1. **Data first.** 40 products with sizes and flavours, MRPs and selling prices, plus 7 coupons that cover
   every case the brief asks for: flat, percent with a cap, category-only, a high minimum, and an expired one.
2. **Pricing as plain functions with tests.** `computeTotals` and `evaluateCoupon` in `lib/pricing.ts` take
   the bag and return everything a screen needs: MRP, discount, coupon discount, delivery fee, payable,
   "add ₹X more" messages. I wrote the tests before the UI, including edge cases like a coupon that stops
   qualifying when you lower a quantity.
3. **Store.** A small Zustand store holds only the bag lines and the coupon code. Totals are never stored,
   always calculated, so they can't go stale. `persist` keeps the bag through a refresh.
4. **Screens**, in the order a shopper sees them, must-haves first, then the extras.

## Decisions worth explaining

- **Free delivery is checked before the coupon.** If someone is at ₹1,050 and applies a ₹100 coupon, they
  shouldn't suddenly pay ₹49 for delivery. It's a small thing, but it's the kind of surprise that makes
  people abandon a cart.
- **A coupon that stops qualifying isn't silently removed.** It stays, marked "not applied", with what to add
  to unlock it again. Silently dropping it felt like the app hiding something.
- **Filters live in the URL.** Sort, category, price and search are search params validated with Zod. Refresh
  or share the link and you see the same list. The back button undoes a filter.
- **The payment gateway is an interface.** The brief says not to use a real gateway, so I built a mock with
  the same shape as Razorpay (`order_…` and `pay_…` IDs, a processing delay, declines). The checkout only
  knows the interface, so a real Razorpay adapter could replace it without touching the screens.
- **Card details stay in the form.** The full card number and CVV only exist while you type. The gateway gets
  the network and last four digits. Nothing card-related is saved, not even in `localStorage`.
- **Double taps can't pay twice.** Pay is disabled until the chosen method is valid. While paying, a locked
  sheet covers the page and a ref blocks a second tap that lands in the same frame. The bag empties the moment
  payment succeeds, so the back button can't repeat the order.
- **I wanted the failure path to be easy to find.** A note at the top of the payment section tells reviewers
  that `fail@upi`, a card ending in 0002, or the Test Bank will fail, so the retry flow can be seen.

## Design

I didn't want it to look like a component library demo. Supplement shoppers read nutrition labels and log
their lifts, so the store borrows from both: ruled notebook paper, condensed uppercase type, a lime
highlighter, and the price breakdown drawn as a "facts" panel. Products are drawn as SVG tubs, pouches and
bottles with the brand's colour, which keeps the page light and consistent without stock photos.

## Trade-offs and what I'd change with more time

- Products and coupons are local data with a fake loading delay, not an API.
- The address book, saved cards and delivery slots are mocked.
- I tested logic and two full flows (checkout and coupons) in jsdom. Next I'd add Playwright tests in a real
  browser at phone and desktop widths.
- The first load is about 180 kB gzipped. Checkout and success already load on demand; I'd look at trimming
  the rest.

## Use of AI

_Say here how you used AI tools, if the brief or the team asks._
