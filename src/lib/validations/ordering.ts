import { z } from "zod";
import { INDIAN_STATES, PINCODE_RE } from "@/lib/india";
import {
  checkbox,
  intField,
  optionalRupeesField,
  optionalText,
  requiredText,
  rupeesField,
} from "./fields";

const indianMobile = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"))
  .transform((v) => `91${v}`);

export const addressInput = z.object({
  fullName: requiredText("Full name", 80),
  phone: indianMobile,
  line1: requiredText("House / flat and street", 160),
  line2: optionalText(160),
  landmark: optionalText(100),
  city: requiredText("City", 60),
  state: z.enum(INDIAN_STATES, { errorMap: () => ({ message: "Select a state" }) }),
  pincode: z.string().trim().regex(PINCODE_RE, "Enter a valid 6-digit PIN code"),
  isDefault: checkbox,
});

export type AddressInput = z.infer<typeof addressInput>;

export const couponCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_-]{3,30}$/, "Coupon codes use 3–30 letters, numbers, - or _");

export const checkoutInput = z.object({
  addressId: z.string().min(1, "Select a delivery address").max(40),
  paymentMethod: z.enum(["COD", "ONLINE"]),
  couponCode: z.preprocess((v) => (v === "" ? undefined : v), couponCode.optional()),
  customerNote: optionalText(500),
});

/** <input type="datetime-local"> has no timezone — interpret it as India Standard Time. */
const istDateTime = z.preprocess((v) => {
  if (v === "" || v === undefined || v === null) return undefined;
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return `${v}:00+05:30`;
  return v;
}, z.coerce.date().optional());

export const couponInput = z
  .object({
    code: couponCode,
    description: optionalText(200),
    type: z.enum(["PERCENT", "FLAT"]),
    /** Percent for PERCENT, rupees for FLAT (converted in the action) */
    value: z.coerce
      .number({ invalid_type_error: "Enter a value" })
      .positive("Enter a value above 0"),
    minOrder: rupeesField,
    maxDiscount: optionalRupeesField,
    startsAt: istDateTime,
    endsAt: istDateTime,
    usageLimit: z.preprocess((v) => (v === "" ? undefined : v), intField(1, 1_000_000).optional()),
    perUserLimit: z.preprocess((v) => (v === "" ? undefined : v), intField(1, 1000).optional()),
    firstOrderOnly: checkbox,
    isActive: checkbox,
  })
  .refine((c) => c.type !== "PERCENT" || c.value <= 100, {
    message: "Percentage cannot exceed 100",
    path: ["value"],
  })
  .refine((c) => !c.startsAt || !c.endsAt || c.endsAt > c.startsAt, {
    message: "End date must be after start date",
    path: ["endsAt"],
  });

export const orderUpdateInput = z.object({
  status: z.enum([
    "PLACED",
    "CONFIRMED",
    "PACKED",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]),
  note: optionalText(500),
  courierName: optionalText(80),
  trackingNumber: optionalText(80),
  trackingUrl: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().url("Enter a full https:// link").max(500).optional(),
  ),
});
