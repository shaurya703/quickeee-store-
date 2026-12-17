import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { AddToBagSheet } from "@/components/product/AddToBagSheet";
import { CATEGORY_DOT } from "@/components/product/categoryStyle";
import { ProductArt } from "@/components/product/ProductArt";
import { ProductCard, ProductCardSkeleton } from "@/components/product/ProductCard";
import { variantLabel } from "@/components/product/VariantPicker";
import { EmptyState } from "@/components/ui/EmptyState";
import { CATEGORIES } from "@/data/categories";
import { getProduct } from "@/data/products";
import type { Product } from "@/data/types";
import { applyListing, type ListingSearch, PRICE_BANDS, SORTS } from "@/features/listing/search";
import { cn } from "@/lib/cn";
import { useBagStore } from "@/store/bag";
import { toast } from "@/store/toast";
import { useWishlistStore } from "@/store/wishlist";

const route = getRouteApi("/");

function Hero({ count, search }: { count: number; search: ListingSearch }) {
  const category = CATEGORIES.find((c) => c.id === search.cat);
  const title = search.wish
    ? "Your wishlist"
    : search.q
      ? `“${search.q}”`
      : (category?.label ?? "The shelf");
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="num text-xs font-bold tracking-[0.2em] text-muted uppercase">
          Log #{String(count).padStart(3, "0")} · {count === 1 ? "1 product" : `${count} products`}
        </p>
        <h1 className="label-type mt-1 text-5xl sm:text-6xl md:text-7xl">{title}</h1>
      </div>
      <p className="max-w-xs text-sm text-ink-2">
        From everyday whey to shilajit and lion's mane. Free delivery on orders of{" "}
        <span className="highlighter num font-bold">₹999+</span>
      </p>
    </div>
  );
}

function FilterBar({ search }: { search: ListingSearch }) {
  const navigate = useNavigate({ from: "/" });
  const sortId = useId();
  const priceId = useId();
  const set = (patch: Partial<ListingSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const hasFilters = Boolean(search.cat || search.price || search.q || search.wish);

  return (
    <section aria-label="Sort and filter" className="mb-6 space-y-3">
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button
          type="button"
          className="chip"
          aria-pressed={!search.cat}
          onClick={() => set({ cat: undefined })}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip"
            aria-pressed={search.cat === c.id}
            onClick={() => set({ cat: search.cat === c.id ? undefined : c.id })}
          >
            <span
              className={cn("size-2.5 rounded-full border border-ink", CATEGORY_DOT[c.id])}
              aria-hidden="true"
            />
            {c.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-40 flex-1 sm:flex-none">
          <label htmlFor={sortId} className="field-label">
            Sort by
          </label>
          <select
            id={sortId}
            className="field min-h-11 pr-8"
            value={search.sort ?? "recommended"}
            onChange={(e) => {
              const sort = e.target.value as keyof typeof SORTS;
              set({ sort: sort === "recommended" ? undefined : sort });
            }}
          >
            {Object.entries(SORTS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-40 flex-1 sm:flex-none">
          <label htmlFor={priceId} className="field-label">
            Price
          </label>
          <select
            id={priceId}
            className="field min-h-11 pr-8"
            value={search.price ?? ""}
            onChange={(e) =>
              set({ price: (e.target.value || undefined) as ListingSearch["price"] })
            }
          >
            <option value="">Any price</option>
            {Object.entries(PRICE_BANDS).map(([id, band]) => (
              <option key={id} value={id}>
                {band.label}
              </option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <Link
            to="/"
            search={{ sort: search.sort }}
            className="btn-ghost min-h-11 text-sm"
            replace
          >
            <X className="size-4" aria-hidden="true" /> Clear filters
          </Link>
        )}
        <p className="ml-auto hidden items-center gap-1.5 text-sm text-muted md:flex">
          <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters are saved in the link,
          so you can share them
        </p>
      </div>
    </section>
  );
}

export function ListingPage() {
  const products = route.useLoaderData();
  const search = route.useSearch();
  const wishlist = useWishlistStore((s) => s.ids);
  const add = useBagStore((s) => s.add);
  const navigate = useNavigate();
  const [active, setActive] = useState<Product | null>(null);
  const visible = useMemo(
    () => applyListing(products, search, wishlist),
    [products, search, wishlist],
  );

  const handleAdd = (product: Product) => {
    const onlyOne = product.sizes.length === 1 && (product.flavours?.length ?? 0) <= 1;
    const size = product.sizes[0];
    if (onlyOne && size) {
      const flavour = product.flavours?.[0] ?? null;
      add(product.id, size.id, flavour);
      toast(`Added ${product.name} (${variantLabel(product, size.id, flavour)})`, {
        tone: "success",
        action: { label: "View bag", onClick: () => navigate({ to: "/bag" }) },
      });
      return;
    }
    setActive(product);
  };

  const emptyArtProduct = getProduct("shaker");

  return (
    <>
      <title>{search.wish ? "Wishlist · Stack Lab" : "Stack Lab · The shelf"}</title>
      <Hero count={visible.length} search={search} />
      <FilterBar search={search} />
      {visible.length === 0 ? (
        search.wish && wishlist.length === 0 ? (
          <EmptyState
            title="Nothing saved yet"
            body="Tap the heart on any product to keep it here for later."
            art={emptyArtProduct && <ProductArt product={emptyArtProduct} />}
            action={
              <Link to="/" className="btn-primary">
                Browse the shelf
              </Link>
            }
          />
        ) : (
          <EmptyState
            title="Empty shelf"
            body={
              <>
                Nothing matches these filters{search.q ? <> for “{search.q}”</> : null}. Try a
                different category or price, or clear everything.
              </>
            }
            action={
              <Link to="/" className="btn-primary">
                Clear filters
              </Link>
            }
          />
        )
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((p, i) => (
            <li key={p.id} className="flex">
              <ProductCard product={p} onAdd={handleAdd} index={i} />
            </li>
          ))}
        </ul>
      )}
      <AddToBagSheet product={active} onClose={() => setActive(null)} />
    </>
  );
}

export function ListingSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading products…</span>
      <div className="mb-5 space-y-2">
        <div className="h-3 w-40 animate-pulse rounded bg-paper-2" />
        <div className="h-14 w-72 max-w-full animate-pulse rounded-lg bg-paper-2" />
      </div>
      <div className="mb-6 flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list that never reorders
          <div key={i} className="h-10 w-28 shrink-0 animate-pulse rounded-full bg-paper-2" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list that never reorders
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
