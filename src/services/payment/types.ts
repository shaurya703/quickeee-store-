import type { CardBrand } from "@/lib/card";

export type UpiApp = "gpay" | "phonepe" | "paytm";

/**
 * What the checkout hands to a gateway. Note the card variant: only the network
 * and last four digits ever leave the form. Full numbers and CVVs are never stored.
 */
export type PaymentMethod =
  | { type: "upi"; app: UpiApp; vpa?: undefined }
  | { type: "upi"; app?: undefined; vpa: string }
  | { type: "card"; brand: CardBrand; last4: string; savedCardId?: string }
  | { type: "netbanking"; bankCode: string; bankName: string }
  | { type: "cod" };

export interface PaymentRequest {
  orderId: string;
  /** Whole rupees. */
  amount: number;
  method: PaymentMethod;
}

export type PaymentResult =
  | { status: "success"; paymentId: string; orderId: string; paidAt: string }
  | { status: "failed"; code: "UPI_DECLINED" | "CARD_DECLINED" | "BANK_TIMEOUT"; message: string };

/**
 * The seam between the app and a payment provider. The app only knows this interface,
 * so swapping the mock for Razorpay means writing one adapter:
 * createOrder → POST /orders on your server, pay → open Razorpay Checkout and verify the signature server-side.
 */
export interface PaymentGateway {
  createOrder(amount: number): Promise<{ orderId: string }>;
  pay(request: PaymentRequest): Promise<PaymentResult>;
}
