import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import { estimatePaid, figuresFromSession, orderCostHkd } from "./sourceStats";

const session = (over: Record<string, unknown>) => over as unknown as Stripe.Checkout.Session;

describe("orderCostHkd", () => {
  it("is USD cost × quantity × rate", () => {
    expect(orderCostHkd({ price: "5.00" }, 2, 7.8)).toBeCloseTo(78);
    expect(orderCostHkd({ price: 3 }, 0, 7.8)).toBeCloseTo(23.4);
  });
  it("is 0 without a price", () => {
    expect(orderCostHkd({}, 1, 7.8)).toBe(0);
    expect(orderCostHkd(null, 1, 7.8)).toBe(0);
  });
});

describe("figuresFromSession", () => {
  it("uses what was paid after the promo code and the real fee", () => {
    const f = figuresFromSession(
      session({
        payment_status: "paid",
        amount_subtotal: 10000,
        amount_total: 9000,
        payment_intent: { latest_charge: { balance_transaction: { amount: 9000, fee: 541 } } },
      }),
      100,
    );
    expect(f).toEqual({ paidHkd: 90, feeHkd: 5.41, estimated: false });
  });
  it("splits a batch session by the order's share", () => {
    const f = figuresFromSession(
      session({
        payment_status: "paid",
        amount_subtotal: 20000,
        amount_total: 18000,
        payment_intent: { latest_charge: { balance_transaction: { amount: 18000, fee: 1000 } } },
      }),
      50,
    )!;
    expect(f.paidHkd).toBeCloseTo(45);
    expect(f.feeHkd).toBeCloseTo(2.5);
  });
  it("estimates the fee when Stripe gives no balance transaction", () => {
    const f = figuresFromSession(session({ payment_status: "paid", amount_subtotal: 10000, amount_total: 10000, payment_intent: "pi_1" }), 100)!;
    expect(f.estimated).toBe(true);
    expect(f.feeHkd).toBeCloseTo(100 * 0.034 + 2.35);
  });
  it("ignores unpaid sessions", () => {
    expect(figuresFromSession(session({ payment_status: "unpaid", amount_total: 100 }), 1)).toBeNull();
  });
});

describe("estimatePaid", () => {
  it("assumes the list price and Stripe's card rate", () => {
    const f = estimatePaid(200);
    expect(f.paidHkd).toBe(200);
    expect(f.feeHkd).toBeCloseTo(9.15);
    expect(f.estimated).toBe(true);
  });
});
