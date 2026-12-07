import { describe, expect, it } from "vitest";
import { computeTotals, couponDiscount, shippingFor, taxOn, type PricingSettings } from "./pricing";

const settings: PricingSettings = {
  pricesIncludeTax: true,
  freeShippingMode: "ALL_ORDERS",
  freeShippingThresholdPaise: 99_900,
  shippingFeePaise: 7_900,
  codFeePaise: 0,
};

const ghee = { unitPricePaise: 129_900, quantity: 1, gstRate: 5 };
const cups = { unitPricePaise: 24_900, quantity: 2, gstRate: 5 };

describe("taxOn", () => {
  it("extracts GST from a tax-inclusive amount", () => {
    expect(taxOn(10_500, 5, true)).toBe(500);
  });
  it("adds GST on a tax-exclusive amount", () => {
    expect(taxOn(10_000, 5, false)).toBe(500);
  });
  it("is zero for a zero rate", () => {
    expect(taxOn(10_000, 0, true)).toBe(0);
  });
});

describe("couponDiscount", () => {
  it("applies a percentage", () => {
    expect(couponDiscount({ type: "PERCENT", value: 10, maxDiscountPaise: null }, 50_000)).toBe(
      5_000,
    );
  });
  it("caps a percentage at the max discount", () => {
    expect(couponDiscount({ type: "PERCENT", value: 50, maxDiscountPaise: 10_000 }, 50_000)).toBe(
      10_000,
    );
  });
  it("never discounts more than the subtotal", () => {
    expect(couponDiscount({ type: "FLAT", value: 90_000, maxDiscountPaise: null }, 50_000)).toBe(
      50_000,
    );
  });
});

describe("shippingFor", () => {
  it("is free for all orders", () => {
    expect(shippingFor(settings, 100)).toEqual({ shippingPaise: 0, freeShippingGapPaise: 0 });
  });
  it("charges below the threshold and reports the gap", () => {
    const s = { ...settings, freeShippingMode: "ABOVE_THRESHOLD" as const };
    expect(shippingFor(s, 49_900)).toEqual({ shippingPaise: 7_900, freeShippingGapPaise: 50_000 });
  });
  it("is free at exactly the threshold", () => {
    const s = { ...settings, freeShippingMode: "ABOVE_THRESHOLD" as const };
    expect(shippingFor(s, 99_900).shippingPaise).toBe(0);
  });
  it("always charges when free delivery is off", () => {
    const s = { ...settings, freeShippingMode: "NONE" as const };
    expect(shippingFor(s, 10_000_000).shippingPaise).toBe(7_900);
  });
});

describe("computeTotals", () => {
  it("totals tax-inclusive lines with free delivery", () => {
    const t = computeTotals({ lines: [ghee, cups], settings });
    expect(t.subtotalPaise).toBe(179_700);
    expect(t.totalPaise).toBe(179_700);
    // GST inside ₹1,299 + ₹498 at 5%
    expect(t.taxPaise).toBe(taxOn(129_900, 5, true) + taxOn(49_800, 5, true));
  });

  it("adds GST on top when prices exclude tax", () => {
    const t = computeTotals({
      lines: [{ unitPricePaise: 10_000, quantity: 1, gstRate: 5 }],
      settings: { ...settings, pricesIncludeTax: false },
    });
    expect(t.taxPaise).toBe(500);
    expect(t.totalPaise).toBe(10_500);
  });

  it("applies coupon before deciding free delivery", () => {
    const t = computeTotals({
      lines: [ghee],
      settings: {
        ...settings,
        freeShippingMode: "ABOVE_THRESHOLD",
        freeShippingThresholdPaise: 129_900,
      },
      coupon: { type: "FLAT", value: 10_000, maxDiscountPaise: null },
    });
    expect(t.discountPaise).toBe(10_000);
    expect(t.shippingPaise).toBe(7_900);
    expect(t.totalPaise).toBe(129_900 - 10_000 + 7_900);
  });

  it("reduces tax in proportion to the discount", () => {
    const t = computeTotals({
      lines: [{ unitPricePaise: 10_500, quantity: 2, gstRate: 5 }],
      settings,
      coupon: { type: "PERCENT", value: 50, maxDiscountPaise: null },
    });
    expect(t.taxPaise).toBe(500); // GST inside ₹105 instead of ₹210
  });

  it("adds the COD fee only for COD", () => {
    const s = { ...settings, codFeePaise: 4_900 };
    expect(computeTotals({ lines: [cups], settings: s, cod: true }).totalPaise).toBe(
      49_800 + 4_900,
    );
    expect(computeTotals({ lines: [cups], settings: s, cod: false }).totalPaise).toBe(49_800);
  });

  it("charges nothing for an empty cart", () => {
    const t = computeTotals({ lines: [], settings: { ...settings, freeShippingMode: "NONE" } });
    expect(t.totalPaise).toBe(0);
  });
});
