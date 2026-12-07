import "server-only";
import { cache } from "react";
import type { StoreSettings } from "@prisma/client";
import { db } from "@/server/db";

export type Settings = Omit<StoreSettings, "defaultGstRate" | "updatedAt"> & {
  defaultGstRate: number;
};

function toDto(row: StoreSettings): Settings {
  const { updatedAt: _updatedAt, ...rest } = row;
  return { ...rest, defaultGstRate: Number(row.defaultGstRate) };
}

/** Store-wide settings (single row). Created with defaults on first access. */
export const getSettings = cache(async (): Promise<Settings> => {
  const row =
    (await db.storeSettings.findUnique({ where: { id: 1 } })) ??
    (await db.storeSettings.create({ data: { id: 1 } }));
  return toDto(row);
});

/** Human-readable delivery line shown on product pages. */
export function deliverySummary(s: Settings, format: (paise: number) => string): string {
  switch (s.freeShippingMode) {
    case "ALL_ORDERS":
      return "Free delivery across India";
    case "ABOVE_THRESHOLD":
      return `Free delivery on orders above ${format(s.freeShippingThresholdPaise)}`;
    case "NONE":
      return `Delivery charge ${format(s.shippingFeePaise)}`;
  }
}
