import { z } from "zod";
import { rupeesToPaise } from "@/lib/utils";

/** HTML checkbox → boolean ("on" when checked, absent when not). */
export const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

/** Empty string → undefined, otherwise trimmed string. */
export const optionalText = (max = 500) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(max).optional(),
  );

export const requiredText = (label: string, max = 200) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max);

export const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only");

export const intField = (min = 0, max = 1_000_000) =>
  z.coerce.number({ invalid_type_error: "Must be a number" }).int().min(min).max(max);

/** Rupee input (string or number) → integer paise. */
export const rupeesField = z.coerce
  .number({ invalid_type_error: "Enter an amount in ₹" })
  .min(0, "Amount cannot be negative")
  .max(10_000_000)
  .transform(rupeesToPaise);

export const optionalRupeesField = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : v),
  rupeesField.optional(),
);

/** Image URL: absolute http(s) or a site-relative path such as /images/... or /media/... */
export const imageUrl = z
  .string()
  .trim()
  .min(1, "Image is required")
  .refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Enter a valid image URL or path");

export const gstRateField = z.coerce.number().min(0).max(28);
