import { createRootRoute, createRoute, createRouter, Link } from "@tanstack/react-router";
import { RootLayout } from "@/components/layout/RootLayout";
import { listingSearchSchema } from "@/features/listing/search";
import { BagPage } from "@/routes/BagPage";
import { CheckoutPage } from "@/routes/CheckoutPage";
import { CouponsPage } from "@/routes/CouponsPage";
import { ListingPage, ListingSkeleton } from "@/routes/ListingPage";
import { SuccessPage } from "@/routes/SuccessPage";
import { fetchProducts } from "@/services/catalog";

function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="label-type text-6xl">404</p>
      <p className="mt-3 text-lg">This page skipped leg day. It doesn't exist.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to the shelf
      </Link>
    </div>
  );
}

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFound });

const listingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: listingSearchSchema,
  loader: () => fetchProducts(),
  pendingComponent: ListingSkeleton,
  pendingMs: 0,
  component: ListingPage,
});

const bagRoute = createRoute({ getParentRoute: () => rootRoute, path: "/bag", component: BagPage });
const couponsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/coupons",
  component: CouponsPage,
});
const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/checkout",
  component: CheckoutPage,
});
const successRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/success",
  component: SuccessPage,
});

const routeTree = rootRoute.addChildren([
  listingRoute,
  bagRoute,
  couponsRoute,
  checkoutRoute,
  successRoute,
]);

export const router = createRouter({
  routeTree,
  scrollRestoration: true,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
