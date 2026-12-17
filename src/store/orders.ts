import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address } from "./checkout";

export interface OrderItem {
  lineId: string;
  productId: string;
  brand: string;
  name: string;
  variant: string;
  qty: number;
  lineTotal: number;
}

export interface Order {
  /** Our order number, shown to the shopper. */
  id: string;
  gatewayOrderId: string;
  paymentId: string;
  placedAt: string;
  methodLabel: string;
  isCod: boolean;
  items: OrderItem[];
  totalMrp: number;
  productDiscount: number;
  couponCode: string | null;
  couponDiscount: number;
  deliveryFee: number;
  amount: number;
  address: Address;
  slotLabel: string;
  estimatedDelivery: string;
}

interface OrderState {
  lastOrder: Order | null;
  setLastOrder: (order: Order) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      lastOrder: null,
      setLastOrder: (order) => set({ lastOrder: order }),
    }),
    { name: "stacklab:last-order", version: 1 },
  ),
);
