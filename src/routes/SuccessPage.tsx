import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Download, Share2, Truck } from "lucide-react";
import { motion } from "motion/react";
import { factsFromOrder, OrderFacts } from "@/components/bag/OrderFacts";
import { AddressLines } from "@/components/checkout/AddressSection";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateTime, formatWeekday } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { useBagStore } from "@/store/bag";
import { type Order, useOrderStore } from "@/store/orders";
import { toast } from "@/store/toast";

function receiptText(order: Order) {
  return [
    `Stack Lab order ${order.id}`,
    `${order.isCod ? "To pay on delivery" : "Paid"}: ${formatINR(order.amount)} (${order.methodLabel})`,
    ...order.items.map((i) => `${i.qty} × ${i.name} (${i.variant}) ${formatINR(i.lineTotal)}`),
    `Arriving ${formatWeekday(new Date(order.estimatedDelivery))}`,
  ].join("\n");
}

export function SuccessPage() {
  const order = useOrderStore((s) => s.lastOrder);
  const clearBag = useBagStore((s) => s.clear);
  const navigate = useNavigate();

  if (!order) {
    return (
      <>
        <title>Order · Stack Lab</title>
        <h1 className="sr-only">No recent order</h1>
        <EmptyState
          title="No order yet"
          body="Once you place an order, its receipt shows up here."
          action={
            <Link to="/" className="btn-primary">
              Start shopping <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
      </>
    );
  }

  const continueShopping = () => {
    clearBag();
    void navigate({ to: "/" });
  };

  const share = async () => {
    const text = receiptText(order);
    if (navigator.share) {
      try {
        await navigator.share({ title: `Stack Lab order ${order.id}`, text });
        return;
      } catch {
        // Cancelled or blocked: fall back to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast("Receipt copied. Paste it anywhere.", { tone: "success" });
    } catch {
      toast("Couldn't share or copy the receipt on this browser.", { tone: "error" });
    }
  };

  const placed = new Date(order.placedAt);
  const itemCount = order.items.reduce((n, i) => n + i.qty, 0);

  return (
    <>
      <title>{`Order ${order.id} · Stack Lab`}</title>
      <div className="mx-auto max-w-3xl">
        <section className="relative overflow-hidden rounded-[var(--radius-card)] border-2 border-ink bg-lime p-6 shadow-[var(--shadow-hard)] sm:p-8">
          <motion.div
            aria-hidden="true"
            initial={{ scale: 2.4, rotate: -24, opacity: 0 }}
            animate={{ scale: 1, rotate: -9, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
            className="label-type absolute top-5 right-4 rounded-lg border-4 border-hot px-3 py-1 text-3xl text-hot sm:right-8 sm:text-5xl"
          >
            {order.isCod ? "Logged" : "Paid"}
          </motion.div>
          <svg viewBox="0 0 52 52" className="size-16 sm:size-20" aria-hidden="true">
            <motion.circle
              cx="26"
              cy="26"
              r="23"
              fill="#121212"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
              style={{ originX: "50%", originY: "50%" }}
            />
            <motion.path
              d="M15 27 l7 7 l15 -16"
              fill="none"
              stroke="#d4ff2a"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.35, ease: "easeOut" }}
            />
          </svg>
          <p className="num mt-4 text-xs font-bold tracking-[0.2em] uppercase">
            Step 3 of 3 · Done
          </p>
          <h1 className="label-type mt-1 text-5xl sm:text-7xl">Order placed</h1>
          <p className="mt-2 max-w-md text-[15px]" role="status">
            {order.isCod
              ? `Pay ${formatINR(order.amount)} when it arrives. We've logged your order.`
              : `We've received ${formatINR(order.amount)}. Your stack is being packed.`}
          </p>
        </section>

        <section aria-label="Order details" className="card mt-5 bg-card p-4 sm:p-6">
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Detail label="Order ID" value={order.id} mono />
            <Detail
              label={order.isCod ? "To pay on delivery" : "Amount paid"}
              value={formatINR(order.amount)}
              mono
            />
            <Detail label="Payment method" value={order.methodLabel} />
            <Detail label="Placed on" value={formatDateTime(placed)} />
            <Detail label="Payment reference" value={order.paymentId} mono small />
          </dl>
          <div className="rule-mid my-5" />
          <div className="flex gap-3">
            <Truck className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">
                Arriving {formatWeekday(new Date(order.estimatedDelivery))}
                <span className="font-normal text-ink-2">
                  {" "}
                  · {order.slotLabel.split(", ").at(-1)}
                </span>
              </p>
              <div className="mt-1 text-sm">
                <AddressLines address={order.address} />
              </div>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-5 md:grid-cols-2 md:items-start">
          <section aria-labelledby="items-heading" className="card bg-card p-4 sm:p-5">
            <h2 id="items-heading" className="label-type text-2xl">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </h2>
            <ul className="mt-2 divide-y divide-ink/15">
              {order.items.map((item) => (
                <li key={item.lineId} className="flex justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0">
                    <span className="block font-semibold">{item.name}</span>
                    <span className="text-ink-2">
                      {item.brand} · {item.variant} · Qty {item.qty}
                    </span>
                  </span>
                  <span className="num shrink-0 font-semibold">{formatINR(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </section>
          <OrderFacts
            facts={factsFromOrder(order)}
            title="Receipt"
            payableLabel={order.isCod ? "To pay on delivery" : "Amount paid"}
          />
        </div>

        <div className="no-print mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-primary text-base" onClick={continueShopping}>
            Continue shopping <ArrowRight className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            <Download className="size-4" aria-hidden="true" /> Download receipt
          </button>
          <button type="button" className="btn-ghost" onClick={() => void share()}>
            <Share2 className="size-4" aria-hidden="true" /> Share
          </button>
        </div>
      </div>
    </>
  );
}

function Detail({
  label,
  value,
  mono,
  small,
}: {
  label: string;
  value: string;
  mono?: boolean;
  small?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="num text-xs font-bold tracking-wider text-muted uppercase">{label}</dt>
      <dd
        className={`${mono ? "num" : ""} ${small ? "text-sm" : "text-lg"} mt-0.5 font-bold break-all`}
      >
        {value}
      </dd>
    </div>
  );
}
