import type { PaymentGateway, PaymentRequest, PaymentResult } from "./types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const randomId = (prefix: string, length = 14) => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return `${prefix}_${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
};

/** Test inputs that make the mock fail, so the failure and retry path can be shown. */
export const MOCK_FAILURES = {
  upiId: "fail@upi",
  cardLast4: "0002",
  bankCode: "FAILBANK",
} as const;

function decide(request: PaymentRequest): PaymentResult | null {
  const { method } = request;
  if (method.type === "upi" && method.vpa?.toLowerCase() === MOCK_FAILURES.upiId) {
    return {
      status: "failed",
      code: "UPI_DECLINED",
      message: "Your UPI app declined the payment. No money was taken.",
    };
  }
  if (method.type === "card" && method.last4 === MOCK_FAILURES.cardLast4) {
    return {
      status: "failed",
      code: "CARD_DECLINED",
      message: "Your bank declined this card. No money was taken.",
    };
  }
  if (method.type === "netbanking" && method.bankCode === MOCK_FAILURES.bankCode) {
    return {
      status: "failed",
      code: "BANK_TIMEOUT",
      message: "The bank didn't respond in time. No money was taken.",
    };
  }
  return null;
}

/** A Razorpay-shaped mock: order IDs look like "order_…", payment IDs like "pay_…". */
export function createMockGateway({ delayMs = 1800 }: { delayMs?: number } = {}): PaymentGateway {
  return {
    async createOrder() {
      await sleep(Math.min(300, delayMs));
      return { orderId: randomId("order") };
    },
    async pay(request) {
      await sleep(delayMs);
      const failure = decide(request);
      if (failure) return failure;
      return {
        status: "success",
        orderId: request.orderId,
        paymentId: request.method.type === "cod" ? randomId("cod") : randomId("pay"),
        paidAt: new Date().toISOString(),
      };
    },
  };
}

export const paymentGateway: PaymentGateway = createMockGateway();
