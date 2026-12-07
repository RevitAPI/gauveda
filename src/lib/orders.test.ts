import { describe, expect, it } from "vitest";
import { canTransition, customerCanCancel, generateOrderNumber } from "./orders";

describe("order status rules", () => {
  it("allows forward moves and cancellation before dispatch", () => {
    expect(canTransition("PLACED", "CONFIRMED")).toBe(true);
    expect(canTransition("PACKED", "CANCELLED")).toBe(true);
    expect(canTransition("SHIPPED", "DELIVERED")).toBe(true);
  });
  it("blocks backward moves and cancelling shipped orders", () => {
    expect(canTransition("SHIPPED", "PACKED")).toBe(false);
    expect(canTransition("SHIPPED", "CANCELLED")).toBe(false);
    expect(canTransition("DELIVERED", "CANCELLED")).toBe(false);
  });
  it("lets customers cancel only before packing", () => {
    expect(customerCanCancel("PLACED")).toBe(true);
    expect(customerCanCancel("CONFIRMED")).toBe(true);
    expect(customerCanCancel("PACKED")).toBe(false);
  });
});

describe("generateOrderNumber", () => {
  it("formats date and suffix", () => {
    const n = generateOrderNumber(new Date(2026, 9, 3), () => 0);
    expect(n).toBe("GV-261003-22222");
  });
  it("uses only unambiguous characters", () => {
    for (let i = 0; i < 200; i++) {
      expect(generateOrderNumber()).toMatch(/^GV-\d{6}-[2-9A-HJ-NP-Z]{5}$/);
    }
  });
});
