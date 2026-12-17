import { emptyDraft, makeOrderNumber, resolvePayment } from "./payment";

const now = new Date("2026-12-17T10:00:00+05:30");
const opts = { codAllowed: true, now };

describe("resolvePayment", () => {
  it("needs a UPI choice, and validates a typed UPI ID", () => {
    const draft = emptyDraft("upi");
    expect(resolvePayment(draft, opts).ok).toBe(false);
    expect(resolvePayment({ ...draft, upiChoice: "gpay" }, opts)).toMatchObject({
      ok: true,
      label: "UPI · Google Pay",
    });
    const bad = resolvePayment({ ...draft, upiChoice: "vpa", vpa: "kesar" }, opts);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.vpa).toMatch(/@/);
    expect(
      resolvePayment({ ...draft, upiChoice: "vpa", vpa: " kesar@okhdfc " }, opts),
    ).toMatchObject({
      ok: true,
      method: { type: "upi", vpa: "kesar@okhdfc" },
    });
  });

  it("asks only for the CVV on a saved card", () => {
    const draft = { ...emptyDraft("card"), cardChoice: "card-hdfc" };
    expect(resolvePayment(draft, opts).ok).toBe(false);
    expect(resolvePayment({ ...draft, savedCvv: "123" }, opts)).toMatchObject({
      ok: true,
      method: { type: "card", brand: "visa", last4: "4242", savedCardId: "card-hdfc" },
    });
  });

  it("validates a new card and passes on only the brand and last four digits", () => {
    const draft = {
      ...emptyDraft("card"),
      cardChoice: "new",
      cardNumber: "5555 5555 5555 4444",
      expiry: "08/29",
      cvv: "123",
      cardName: "Kesar",
    };
    const result = resolvePayment(draft, opts);
    expect(result).toEqual({
      ok: true,
      method: { type: "card", brand: "mastercard", last4: "4444" },
      label: "Mastercard •••• 4444",
    });
    const expired = resolvePayment({ ...draft, expiry: "11/26" }, opts);
    expect(expired.ok).toBe(false);
    if (!expired.ok) expect(expired.errors.expiry).toBe("This card has expired");
  });

  it("needs a bank for net banking", () => {
    expect(resolvePayment(emptyDraft("netbanking"), opts).ok).toBe(false);
    expect(resolvePayment({ ...emptyDraft("netbanking"), bankCode: "HDFC" }, opts)).toMatchObject({
      ok: true,
      label: "Net banking · HDFC Bank",
    });
  });

  it("blocks cash on delivery when the order is too big", () => {
    expect(resolvePayment(emptyDraft("cod"), { codAllowed: false, now }).ok).toBe(false);
    expect(resolvePayment(emptyDraft("cod"), opts).ok).toBe(true);
  });
});

it("makes readable order numbers", () => {
  expect(makeOrderNumber(now)).toMatch(/^SL-261217-[A-Z2-9]{4}$/);
});
