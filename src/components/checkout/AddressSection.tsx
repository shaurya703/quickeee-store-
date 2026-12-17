import { MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { type Address, useCheckoutStore, useSelectedAddress } from "@/store/checkout";
import { toast } from "@/store/toast";
import { AddressForm } from "./AddressForm";

export function AddressLines({ address }: { address: Address }) {
  return (
    <>
      <p className="font-bold">
        {address.name}{" "}
        <span className="num ml-1 text-sm font-normal text-ink-2">+91 {address.phone}</span>
      </p>
      <p className="mt-1 text-[15px] text-ink-2">
        {[address.line1, address.line2, `${address.city}, ${address.state} ${address.pincode}`]
          .filter(Boolean)
          .join(", ")}
      </p>
    </>
  );
}

export function AddressSection() {
  const address = useSelectedAddress();
  const addresses = useCheckoutStore((s) => s.addresses);
  const selectAddress = useCheckoutStore((s) => s.selectAddress);
  const addAddress = useCheckoutStore((s) => s.addAddress);
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const close = () => {
    setOpen(false);
    setAdding(false);
  };

  return (
    <section aria-labelledby="address-heading" className="card bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 id="address-heading" className="label-type text-3xl">
          <span className="num mr-2 text-base text-muted">01</span>Deliver to
        </h2>
        {address && (
          <button
            type="button"
            className="btn-ghost min-h-10 px-3 text-sm"
            onClick={() => setOpen(true)}
          >
            Change
          </button>
        )}
      </div>

      {address ? (
        <div className="mt-3 flex gap-3">
          <MapPin className="mt-1 size-5 shrink-0" aria-hidden="true" />
          <div>
            <span className="num rounded-md bg-lime px-1.5 py-0.5 text-xs font-bold uppercase">
              {address.label}
            </span>
            <div className="mt-1.5">
              <AddressLines address={address} />
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn-primary mt-3"
          onClick={() => {
            setAdding(true);
            setOpen(true);
          }}
        >
          <Plus className="size-4" aria-hidden="true" /> Add a delivery address
        </button>
      )}

      <Sheet open={open} onClose={close} title={adding ? "New address" : "Choose address"}>
        {adding ? (
          <AddressForm
            onCancel={() => setAdding(false)}
            onSave={(values) => {
              addAddress(values);
              close();
              toast("Address saved. We'll deliver there.", { tone: "success" });
            }}
          />
        ) : (
          <fieldset>
            <legend className="sr-only">Saved addresses</legend>
            <div className="space-y-3">
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-2xl border-2 border-ink p-3.5 has-[:checked]:bg-lime/40 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink",
                  )}
                >
                  <input
                    type="radio"
                    name="address"
                    value={a.id}
                    checked={a.id === address?.id}
                    onChange={() => {
                      selectAddress(a.id);
                      close();
                    }}
                    className="mt-1 size-5 shrink-0 accent-ink"
                  />
                  <span className="min-w-0">
                    <span className="num text-xs font-bold uppercase">{a.label}</span>
                    <AddressLines address={a} />
                  </span>
                </label>
              ))}
            </div>
            <button type="button" className="btn-ghost mt-4 w-full" onClick={() => setAdding(true)}>
              <Plus className="size-4" aria-hidden="true" /> Add a new address
            </button>
          </fieldset>
        )}
      </Sheet>
    </section>
  );
}
