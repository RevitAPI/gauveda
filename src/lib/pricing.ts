/**
 * Pure order-pricing rules shared by cart, checkout and order placement.
 * All amounts are integer paise. No I/O here — see pricing.test.ts.
 *
 * Tax model: GST applies to goods only. Delivery and COD charges are passed through as-is
 * (revisit with your CA once GST-registered).
 */

export type PricingLine = {
  unitPricePaise: number;
  quantity: number;
  /** GST percent, e.g. 5 */
  gstRate: number;
};

export type PricingSettings = {
  pricesIncludeTax: boolean;
  freeShippingMode: "ALL_ORDERS" | "ABOVE_THRESHOLD" | "NONE";
  freeShippingThresholdPaise: number;
  shippingFeePaise: number;
  codFeePaise: number;
};

export type PricingCoupon = {
  type: "PERCENT" | "FLAT";
  /** Percent (1–100) for PERCENT, paise for FLAT */
  value: number;
  maxDiscountPaise: number | null;
};

export type PricedLine = PricingLine & { lineTotalPaise: number; taxPaise: number };

export type OrderTotals = {
  lines: PricedLine[];
  /** Sum of line totals at listed prices */
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  /** GST included in (or added to) the goods value after discount */
  taxPaise: number;
  totalPaise: number;
  /** Amount still needed for free delivery (0 when already free / not applicable) */
  freeShippingGapPaise: number;
};

export function couponDiscount(coupon: PricingCoupon, subtotalPaise: number): number {
  const raw =
    coupon.type === "PERCENT"
      ? Math.floor((subtotalPaise * Math.min(Math.max(coupon.value, 0), 100)) / 100)
      : Math.max(coupon.value, 0);
  const capped = coupon.maxDiscountPaise !== null ? Math.min(raw, coupon.maxDiscountPaise) : raw;
  return Math.min(capped, subtotalPaise);
}

export function shippingFor(
  settings: PricingSettings,
  goodsValuePaise: number,
): { shippingPaise: number; freeShippingGapPaise: number } {
  switch (settings.freeShippingMode) {
    case "ALL_ORDERS":
      return { shippingPaise: 0, freeShippingGapPaise: 0 };
    case "NONE":
      return { shippingPaise: settings.shippingFeePaise, freeShippingGapPaise: 0 };
    case "ABOVE_THRESHOLD": {
      const gap = settings.freeShippingThresholdPaise - goodsValuePaise;
      return gap > 0
        ? { shippingPaise: settings.shippingFeePaise, freeShippingGapPaise: gap }
        : { shippingPaise: 0, freeShippingGapPaise: 0 };
    }
  }
}

/** GST contained in a tax-inclusive amount, or added on top of a tax-exclusive one. */
export function taxOn(amountPaise: number, gstRate: number, inclusive: boolean): number {
  if (gstRate <= 0) return 0;
  return inclusive
    ? Math.round((amountPaise * gstRate) / (100 + gstRate))
    : Math.round((amountPaise * gstRate) / 100);
}

export function computeTotals({
  lines,
  settings,
  coupon = null,
  cod = false,
}: {
  lines: PricingLine[];
  settings: PricingSettings;
  coupon?: PricingCoupon | null;
  cod?: boolean;
}): OrderTotals {
  const subtotalPaise = lines.reduce((sum, l) => sum + l.unitPricePaise * l.quantity, 0);
  const discountPaise = coupon ? couponDiscount(coupon, subtotalPaise) : 0;
  // Discount is spread across lines in proportion to their value for tax purposes.
  const ratio = subtotalPaise > 0 ? (subtotalPaise - discountPaise) / subtotalPaise : 0;

  const priced: PricedLine[] = lines.map((l) => {
    const lineTotalPaise = l.unitPricePaise * l.quantity;
    return {
      ...l,
      lineTotalPaise,
      taxPaise: taxOn(Math.round(lineTotalPaise * ratio), l.gstRate, settings.pricesIncludeTax),
    };
  });
  const taxPaise = priced.reduce((sum, l) => sum + l.taxPaise, 0);

  const goodsAfterDiscount = subtotalPaise - discountPaise;
  const { shippingPaise, freeShippingGapPaise } =
    lines.length > 0
      ? shippingFor(settings, goodsAfterDiscount)
      : { shippingPaise: 0, freeShippingGapPaise: 0 };
  const codFeePaise = cod ? settings.codFeePaise : 0;

  const totalPaise =
    goodsAfterDiscount + (settings.pricesIncludeTax ? 0 : taxPaise) + shippingPaise + codFeePaise;

  return {
    lines: priced,
    subtotalPaise,
    discountPaise,
    shippingPaise,
    codFeePaise,
    taxPaise,
    totalPaise,
    freeShippingGapPaise,
  };
}
