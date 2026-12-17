import { variantLabel } from "@/components/product/VariantPicker";
import type { Totals } from "@/lib/pricing";
import type { PaymentMethod } from "@/services/payment/types";
import type { Address } from "@/store/checkout";
import type { Order } from "@/store/orders";
import { makeOrderNumber } from "./payment";
import type { Slot } from "./slots";

interface BuildOrderInput {
  totals: Totals;
  address: Address;
  slot: Slot;
  method: PaymentMethod;
  methodLabel: string;
  gatewayOrderId: string;
  paymentId: string;
  placedAt: Date;
}

/** A frozen copy of the bag at the moment of payment, so the receipt survives clearing the bag. */
export function buildOrder(input: BuildOrderInput): Order {
  const { totals, address, slot, method } = input;
  return {
    id: makeOrderNumber(input.placedAt),
    gatewayOrderId: input.gatewayOrderId,
    paymentId: input.paymentId,
    placedAt: input.placedAt.toISOString(),
    methodLabel: input.methodLabel,
    isCod: method.type === "cod",
    items: totals.lines.map((line) => ({
      lineId: line.lineId,
      productId: line.productId,
      brand: line.product.brand,
      name: line.product.name,
      variant: variantLabel(line.product, line.sizeId, line.flavour),
      qty: line.qty,
      lineTotal: line.lineTotal,
    })),
    totalMrp: totals.totalMrp,
    productDiscount: totals.productDiscount,
    couponCode: totals.appliedCoupon?.coupon.code ?? null,
    couponDiscount: totals.couponDiscount,
    deliveryFee: totals.deliveryFee,
    amount: totals.payable,
    address,
    slotLabel: `${slot.dayLabel}, ${slot.window}`,
    estimatedDelivery: slot.date.toISOString(),
  };
}
