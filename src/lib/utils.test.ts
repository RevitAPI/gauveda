import { describe, expect, it } from "vitest";
import { discountPercent, formatPrice, rupeesToPaise } from "./utils";

describe("formatPrice", () => {
  it("drops decimals for whole rupees", () => {
    expect(formatPrice(129_900)).toBe("₹1,299");
  });
  it("always shows two decimals when there are paise", () => {
    expect(formatPrice(44_820)).toBe("₹448.20");
    expect(formatPrice(5)).toBe("₹0.05");
  });
  it("uses Indian digit grouping", () => {
    expect(formatPrice(12_345_600)).toBe("₹1,23,456");
  });
});

describe("rupeesToPaise", () => {
  it("rounds to the nearest paisa", () => {
    expect(rupeesToPaise(19.99)).toBe(1999);
    expect(rupeesToPaise(0.105)).toBe(11);
  });
});

describe("discountPercent", () => {
  it("is null without a higher MRP", () => {
    expect(discountPercent(1000, null)).toBeNull();
    expect(discountPercent(1000, 1000)).toBeNull();
  });
  it("rounds the saving", () => {
    expect(discountPercent(129_900, 149_900)).toBe(13);
  });
});
