import { createMockGateway } from "./mockGateway";

const gateway = createMockGateway({ delayMs: 0 });

describe("mock payment gateway", () => {
  it("succeeds with Razorpay-style IDs", async () => {
    const { orderId } = await gateway.createOrder(1299);
    expect(orderId).toMatch(/^order_/);
    const result = await gateway.pay({
      orderId,
      amount: 1299,
      method: { type: "upi", vpa: "kesar@ybl" },
    });
    expect(result).toMatchObject({ status: "success", orderId });
    if (result.status === "success") expect(result.paymentId).toMatch(/^pay_/);
  });

  it("fails for fail@upi", async () => {
    const result = await gateway.pay({
      orderId: "order_x",
      amount: 1,
      method: { type: "upi", vpa: "FAIL@upi" },
    });
    expect(result).toMatchObject({ status: "failed", code: "UPI_DECLINED" });
  });

  it("declines cards ending 0002", async () => {
    const result = await gateway.pay({
      orderId: "order_x",
      amount: 1,
      method: { type: "card", brand: "visa", last4: "0002" },
    });
    expect(result).toMatchObject({ status: "failed", code: "CARD_DECLINED" });
  });
});
