import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CardBrand } from "@/lib/card";
import type { AddressValues } from "@/lib/validation";

export interface Address extends AddressValues {
  id: string;
}

export type MethodType = "upi" | "card" | "netbanking" | "cod";

export interface SavedCard {
  id: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
  holder: string;
}

/** Mocked "saved on your account" data. */
const SEED_ADDRESSES: Address[] = [
  {
    id: "addr-home",
    label: "Home",
    name: "Kesar",
    phone: "9876543210",
    line1: "Flat 402, Sunrise Residency, 27th Main",
    line2: "HSR Layout Sector 2",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560102",
  },
  {
    id: "addr-gym",
    label: "Gym",
    name: "Kesar",
    phone: "9876543210",
    line1: "Iron Temple Gym, 80 Feet Road",
    line2: "Koramangala 4th Block",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560034",
  },
];

export const SAVED_CARDS: SavedCard[] = [
  { id: "card-hdfc", brand: "visa", last4: "4242", expiry: "09/29", holder: "KESAR" },
  { id: "card-sbi", brand: "rupay", last4: "1110", expiry: "03/28", holder: "KESAR" },
];

interface CheckoutState {
  addresses: Address[];
  selectedAddressId: string | null;
  lastMethod: MethodType | null;
  slotId: string | null;
  selectAddress: (id: string) => void;
  addAddress: (address: AddressValues) => string;
  rememberMethod: (method: MethodType) => void;
  selectSlot: (slotId: string) => void;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      addresses: SEED_ADDRESSES,
      selectedAddressId: SEED_ADDRESSES[0]?.id ?? null,
      lastMethod: null,
      slotId: null,
      selectAddress: (id) => set({ selectedAddressId: id }),
      addAddress: (address) => {
        const id = `addr-${crypto.randomUUID().slice(0, 8)}`;
        set((s) => ({ addresses: [...s.addresses, { ...address, id }], selectedAddressId: id }));
        return id;
      },
      rememberMethod: (method) => set({ lastMethod: method }),
      selectSlot: (slotId) => set({ slotId }),
    }),
    { name: "stacklab:checkout", version: 1 },
  ),
);

export const useSelectedAddress = () =>
  useCheckoutStore((s) => s.addresses.find((a) => a.id === s.selectedAddressId) ?? null);
