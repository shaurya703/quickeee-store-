import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Heart, Search } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useWishlistStore } from "@/store/wishlist";
import { BagButton } from "./BagButton";

function SearchBox({ className }: { className?: string }) {
  const navigate = useNavigate();
  const id = useId();
  const currentQ = useRouterState({
    select: (s) =>
      s.location.pathname === "/" ? ((s.location.search as { q?: string }).q ?? "") : "",
  });
  const [value, setValue] = useState(currentQ);
  useEffect(() => setValue(currentQ), [currentQ]);

  return (
    <search className={className}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const q = value.trim();
          navigate({ to: "/", search: (prev) => ({ ...prev, q: q || undefined }) });
        }}
      >
        <label htmlFor={id} className="sr-only">
          Search supplements
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id={id}
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search whey, shilajit, kesar pista…"
            className="field min-h-12 pl-10"
            enterKeyHint="search"
            autoComplete="off"
          />
        </div>
      </form>
    </search>
  );
}

export function Header() {
  const wishCount = useWishlistStore((s) => s.ids.length);
  return (
    <header className="no-print sticky top-0 z-30 border-b-2 border-ink bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-6 md:px-8">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2 rounded-lg"
          aria-label="Stack Lab home"
        >
          <span className="grid size-10 place-items-center rounded-lg border-2 border-ink bg-ink text-lime shadow-[var(--shadow-hard-sm)] transition-transform group-hover:-rotate-6">
            <span className="label-type text-lg">SL</span>
          </span>
          <span className="label-type hidden text-2xl sm:block">
            Stack<span className="text-hot">/</span>Lab
          </span>
        </Link>
        <SearchBox className="hidden flex-1 md:block md:max-w-xl" />
        <nav aria-label="Account" className="ml-auto flex items-center gap-2.5">
          <Link
            to="/"
            search={{ wish: true }}
            className="btn-ghost relative size-12 px-0"
            aria-label={`Wishlist, ${wishCount} saved`}
          >
            <Heart className="size-5" aria-hidden="true" />
            {wishCount > 0 && (
              <span
                aria-hidden="true"
                className="num absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-lime"
              >
                {wishCount}
              </span>
            )}
          </Link>
          <BagButton />
        </nav>
      </div>
      <SearchBox className="px-4 pb-3 md:hidden" />
    </header>
  );
}
