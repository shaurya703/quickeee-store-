import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Lock, ReceiptText } from "lucide-react";
import { type FormEvent, useMemo, useRef, useState } from "react";
import { StickyPayBar } from "@/components/bag/StickyPayBar";
import { AddressSection } from "@/components/checkout/AddressSection";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import { PaymentSection } from "@/components/checkout/PaymentSection";
import { PaymentStatusSheet, type PayStatus } from "@/components/checkout/PaymentStatusSheet";
import { SlotPicker } from "@/components/checkout/SlotPicker";
import { EmptyState } from "@/components/ui/EmptyState";
import { Sheet } from "@/components/ui/Sheet";
import { buildOrder } from "@/features/checkout/order";
import { emptyDraft, type PaymentDraft, resolvePayment } from "@/features/checkout/payment";
import { type Slot, upcomingSlots } from "@/features/checkout/slots";
import { formatINR } from "@/lib/money";
import { isCodAllowed } from "@/lib/pricing";
import { paymentGateway } from "@/services/payment/mockGateway";
import { useBagStore, useTotals } from "@/store/bag";
import { useCheckoutStore, useSelectedAddress } from "@/store/checkout";
import { useOrderStore } from "@/store/orders";

export function CheckoutPage() {
  const totals = useTotals();
  const navigate = useNavigate();
  const address = useSelectedAddress();
  const clearBag = useBagStore((s) => s.clear);
  const setLastOrder = useOrderStore((s) => s.setLastOrder);
  const { lastMethod, rememberMethod, slotId, selectSlot } = useCheckoutStore();

  const codAllowed = isCodAllowed(totals.payable);
  const [draft, setDraft] = useState<PaymentDraft>(() =>
    emptyDraft(lastMethod && (lastMethod !== "cod" || codAllowed) ? lastMethod : "upi"),
  );
  const update = (patch: Partial<PaymentDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const slots = useMemo(() => upcomingSlots(), []);
  const slot: Slot = slots.find((s) => s.id === slotId) ?? (slots[0] as Slot);

  const [status, setStatus] = useState<PayStatus>({ kind: "idle" });
  const [summaryOpen, setSummaryOpen] = useState(false);
  // A ref, not just state: two taps in the same frame both see the old state, but not the old ref.
  const paying = useRef(false);

  // The method can become invalid while the page is open (e.g. COD after the total grows),
  // so this is recomputed on every render rather than stored.
  const payment = resolvePayment(draft, { codAllowed });
  const ready = payment.ok && address !== null;
  const blocker = !address ? "Add a delivery address" : payment.ok ? null : payment.reason;
  const isCod = draft.type === "cod";
  const payLabel = isCod
    ? `Place order · ${formatINR(totals.payable)}`
    : `Pay ${formatINR(totals.payable)}`;

  async function pay() {
    if (paying.current || !payment.ok || !address) return;
    paying.current = true;
    const { method, label } = payment;
    const snapshot = totals;
    setStatus({ kind: "processing", label, amount: snapshot.payable });
    try {
      const { orderId } = await paymentGateway.createOrder(snapshot.payable);
      const result = await paymentGateway.pay({ orderId, amount: snapshot.payable, method });
      if (result.status === "failed") {
        setStatus({ kind: "failed", message: result.message, label });
        return;
      }
      setStatus({ kind: "placed" });
      setLastOrder(
        buildOrder({
          totals: snapshot,
          address,
          slot,
          method,
          methodLabel: label,
          gatewayOrderId: result.orderId,
          paymentId: result.paymentId,
          placedAt: new Date(result.paidAt),
        }),
      );
      rememberMethod(draft.type);
      // The order is paid, so the bag is emptied now. Going back can't pay for it twice.
      clearBag();
      await navigate({ to: "/success", replace: true });
    } catch {
      setStatus({
        kind: "failed",
        message: "Something went wrong on our side. No money was taken.",
        label,
      });
    } finally {
      paying.current = false;
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void pay();
  };

  if (status.kind === "placed") {
    return <PaymentStatusSheet status={status} onRetry={() => {}} onChangeMethod={() => {}} />;
  }

  if (totals.lines.length === 0) {
    return (
      <>
        <title>Checkout · Stack Lab</title>
        <h1 className="sr-only">Checkout</h1>
        <EmptyState
          title="Nothing to pay for"
          body="Your bag is empty, so there's nothing to check out yet."
          action={
            <Link to="/" className="btn-primary">
              Back to the shelf <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
      </>
    );
  }

  const payButton = (className: string) => (
    <button
      type="submit"
      form="checkout-form"
      className={className}
      disabled={!ready || status.kind === "processing"}
      aria-describedby={blocker ? "pay-blocker" : undefined}
    >
      {!isCod && <Lock className="size-4" aria-hidden="true" />}
      <span className="num">{payLabel}</span>
    </button>
  );

  return (
    <>
      <title>Checkout · Stack Lab</title>
      <div className="mb-5">
        <p className="num text-xs font-bold tracking-[0.2em] text-muted uppercase">
          Step 2 of 3 · Pay
        </p>
        <h1 className="label-type mt-1 text-5xl sm:text-6xl">Checkout</h1>
      </div>

      <form id="checkout-form" onSubmit={submit} noValidate>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="space-y-4">
            <AddressSection />
            <SlotPicker value={slot} onChange={(s) => selectSlot(s.id)} />
            <PaymentSection
              draft={draft}
              update={update}
              errors={payment.ok ? {} : payment.errors}
              codAllowed={codAllowed}
              payable={totals.payable}
              lastMethod={lastMethod}
            />
          </div>

          <aside
            className="hidden space-y-4 lg:sticky lg:top-24 lg:block"
            aria-label="Order summary"
          >
            <CheckoutSummary totals={totals} />
            {payButton("btn-primary w-full text-base")}
            {/* Also describes the phone Pay button: aria-describedby works on hidden elements. */}
            {blocker && (
              <p id="pay-blocker" className="text-center text-sm text-ink-2">
                {blocker} to pay
              </p>
            )}
          </aside>
        </div>
      </form>

      <StickyPayBar
        amount={totals.payable}
        caption={
          blocker
            ? `${blocker} to pay`
            : `${totals.itemCount} items · ${draft.type === "cod" ? "Cash on delivery" : "Ready to pay"}`
        }
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost size-11 px-0"
            onClick={() => setSummaryOpen(true)}
            aria-label="View order summary"
          >
            <ReceiptText className="size-5" aria-hidden="true" />
          </button>
          {payButton("btn-primary")}
        </div>
      </StickyPayBar>

      <Sheet open={summaryOpen} onClose={() => setSummaryOpen(false)} title="Order summary">
        <CheckoutSummary totals={totals} />
      </Sheet>

      <PaymentStatusSheet
        status={status}
        onRetry={() => void pay()}
        onChangeMethod={() => {
          setStatus({ kind: "idle" });
          document
            .getElementById("pay-heading")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    </>
  );
}
