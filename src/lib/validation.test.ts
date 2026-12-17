import { detectBrand, formatCardNumber, formatExpiry, passesLuhn } from "./card";
import {
  addressSchema,
  cardNameSchema,
  cardNumberSchema,
  couponCodeSchema,
  cvvSchema,
  expirySchema,
  firstError,
  upiIdSchema,
} from "./validation";

describe("UPI ID", () => {
  it.each(["kesar@okhdfc", "kesar.r@ybl", "9876543210@paytm", "fail@upi"])("accepts %s", (v) => {
    expect(firstError(upiIdSchema, v)).toBeNull();
  });
  it("explains missing @", () => {
    expect(firstError(upiIdSchema, "kesarokhdfc")).toMatch(/with an @/);
  });
  it.each(["k@", "@ybl", "kesar @ybl", "kesar@1bank"])("rejects %s", (v) => {
    expect(firstError(upiIdSchema, v)).not.toBeNull();
  });
});

describe("cards", () => {
  it("detects networks from partial numbers", () => {
    expect(detectBrand("4")).toBe("visa");
    expect(detectBrand("5555")).toBe("mastercard");
    expect(detectBrand("2221 00")).toBe("mastercard");
    expect(detectBrand("6522")).toBe("rupay");
    expect(detectBrand("508")).toBe("rupay");
    expect(detectBrand("3782")).toBeNull();
  });

  it("groups numbers in fours", () => {
    expect(formatCardNumber("41111111111111119999")).toBe("4111 1111 1111 1111");
    expect(formatCardNumber("41111")).toBe("4111 1");
  });

  it("runs the Luhn check", () => {
    expect(passesLuhn("4111111111111111")).toBe(true);
    expect(passesLuhn("4111111111111112")).toBe(false);
  });

  it("validates a full card number", () => {
    expect(firstError(cardNumberSchema, "4111 1111 1111 1111")).toBeNull();
    expect(firstError(cardNumberSchema, "5555 5555 5555 4444")).toBeNull();
    expect(firstError(cardNumberSchema, "6521 1111 1111 1110")).toBeNull();
    expect(firstError(cardNumberSchema, "4111 1111")).toBe("Card numbers have 16 digits");
    expect(firstError(cardNumberSchema, "3782 8224 6310 0052")).toBe(
      "We accept Visa, Mastercard and RuPay cards",
    );
    expect(firstError(cardNumberSchema, "4111 1111 1111 1112")).toMatch(/doesn't look right/);
  });

  it("formats expiry while typing", () => {
    expect(formatExpiry("4")).toBe("04/");
    expect(formatExpiry("12")).toBe("12/");
    expect(formatExpiry("1227")).toBe("12/27");
    expect(formatExpiry("12", "12/")).toBe("12");
  });

  it("checks expiry against today", () => {
    const now = new Date("2026-12-17T12:00:00+05:30");
    const schema = expirySchema(now);
    expect(firstError(schema, "12/26")).toBeNull();
    expect(firstError(schema, "11/26")).toBe("This card has expired");
    expect(firstError(schema, "13/27")).toBe("The month should be between 01 and 12");
    expect(firstError(schema, "1227")).toMatch(/MM\/YY/);
    expect(firstError(schema, "01/60")).toBe("Check the expiry year");
  });

  it("checks CVV and name", () => {
    expect(firstError(cvvSchema, "123")).toBeNull();
    expect(firstError(cvvSchema, "12")).toMatch(/3 digits/);
    expect(firstError(cardNameSchema, "Kesar R")).toBeNull();
    expect(firstError(cardNameSchema, "K3sar")).toMatch(/letters only/);
  });
});

describe("coupon code entry", () => {
  it("gives a specific error for each problem", () => {
    expect(firstError(couponCodeSchema, "  ")).toBe("Enter a coupon code");
    expect(firstError(couponCodeSchema, "AB")).toMatch(/4 to 12/);
    expect(firstError(couponCodeSchema, "STACK-200")).toMatch(/letters and numbers/);
    expect(firstError(couponCodeSchema, "stack200")).toBeNull();
  });
});

describe("address", () => {
  const valid = {
    name: "Kesar",
    phone: "98765 43210",
    line1: "12, 4th Cross, HSR Layout",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560102",
  };
  it("accepts a valid address and cleans the phone number", () => {
    const parsed = addressSchema.parse(valid);
    expect(parsed.phone).toBe("9876543210");
    expect(parsed.label).toBe("Home");
  });
  it("rejects bad phone numbers and pincodes", () => {
    expect(addressSchema.safeParse({ ...valid, phone: "12345" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, pincode: "060102" }).success).toBe(false);
  });
});
