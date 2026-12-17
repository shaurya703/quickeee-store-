import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useBagCount } from "@/store/bag";

export function BagButton() {
  const count = useBagCount();
  const label = count === 1 ? "Bag, 1 item" : `Bag, ${count} items`;
  return (
    <Link
      to="/bag"
      aria-label={label}
      className="btn-primary relative size-12 px-0"
      activeProps={{ "aria-current": "page" }}
    >
      <ShoppingBag className="size-5" aria-hidden="true" />
      <AnimatePresence initial={false}>
        {count > 0 && (
          <motion.span
            key={count}
            aria-hidden="true"
            initial={{ scale: 0.4, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 14 }}
            className="num absolute -top-2.5 -right-2.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-ink bg-hot px-1 text-xs font-bold text-white"
          >
            {count > 99 ? "99+" : count}
          </motion.span>
        )}
      </AnimatePresence>
      {/* Announce changes once, politely, without reading the whole button again. */}
      <span className="sr-only" aria-live="polite">
        {count > 0 ? `${count} in bag` : ""}
      </span>
    </Link>
  );
}
