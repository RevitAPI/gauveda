import { z } from "zod";
import {
  checkbox,
  gstRateField,
  imageUrl,
  intField,
  optionalRupeesField,
  optionalText,
  requiredText,
  rupeesField,
  slug,
} from "./fields";

export const adminLoginInput = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const categoryInput = z.object({
  name: requiredText("Name", 80),
  slug,
  description: optionalText(1000),
  imageUrl: optionalText(500),
  sortOrder: intField(0, 10_000).default(0),
  isActive: checkbox,
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
});

export const variantInput = z
  .object({
    id: z.string().optional(),
    name: requiredText("Variant name", 60),
    sku: requiredText("SKU", 40).transform((v) => v.toUpperCase()),
    price: rupeesField,
    mrp: optionalRupeesField,
    stock: intField(0, 1_000_000),
    weightGrams: z.preprocess(
      (v) => (v === "" || v === null ? undefined : v),
      intField(0, 100_000).optional(),
    ),
    isDefault: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .refine((v) => v.mrp === undefined || v.mrp >= v.price, {
    message: "MRP must be greater than or equal to price",
    path: ["mrp"],
  });

export const productImageInput = z.object({
  url: imageUrl,
  alt: optionalText(160),
});

export const specInput = z.object({
  label: requiredText("Label", 60),
  value: requiredText("Value", 200),
});

/**
 * Parses a JSON string posted from a hidden input, then validates it with `schema`.
 * Each item is parsed exactly once — never pipe into a second schema, or transforms
 * (e.g. rupees → paise) would be applied twice.
 */
const jsonArray = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => {
    if (typeof v !== "string" || v === "") return [];
    try {
      return JSON.parse(v);
    } catch {
      return v;
    }
  }, schema);

export const productInput = z.object({
  name: requiredText("Name", 120),
  slug,
  categoryId: requiredText("Category", 40),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  tagline: optionalText(120),
  shortDescription: optionalText(300),
  description: requiredText("Description", 10_000),
  highlights: jsonArray(z.array(z.string().trim().min(1).max(160)).max(12)),
  ingredients: optionalText(2000),
  usage: optionalText(2000),
  storage: optionalText(1000),
  specs: jsonArray(z.array(specInput).max(20)),
  gstRate: z.preprocess((v) => (v === "" ? undefined : v), gstRateField.optional()),
  hsnCode: optionalText(12),
  isFeatured: checkbox,
  sortOrder: intField(0, 10_000).default(0),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  variants: jsonArray(
    z
      .array(variantInput)
      .min(1, "Add at least one variant")
      .max(20)
      .refine((vs) => new Set(vs.map((v) => v.sku)).size === vs.length, "SKUs must be unique"),
  ),
  images: jsonArray(z.array(productImageInput).max(12)),
});

export type ProductInput = z.infer<typeof productInput>;

export const bannerInput = z.object({
  eyebrow: optionalText(60),
  title: requiredText("Title", 140),
  subtitle: optionalText(300),
  imageUrl,
  ctaLabel: optionalText(40),
  ctaHref: optionalText(200),
  secondaryCtaLabel: optionalText(40),
  secondaryCtaHref: optionalText(200),
  sortOrder: intField(0, 1000).default(0),
  isActive: checkbox,
});

export const testimonialInput = z.object({
  name: requiredText("Name", 80),
  location: optionalText(80),
  quote: requiredText("Quote", 1000),
  rating: intField(1, 5).default(5),
  sortOrder: intField(0, 1000).default(0),
  isActive: checkbox,
});

export const pageInput = z.object({
  title: requiredText("Title", 120),
  slug,
  content: requiredText("Content", 50_000),
  seoDescription: optionalText(170),
  isPublished: checkbox,
});

export const enquiryUpdateInput = z.object({
  status: z.enum(["NEW", "CONTACTED", "CLOSED"]),
  adminNotes: optionalText(5000),
});

export const settingsInput = z
  .object({
    storeName: requiredText("Store name", 80),
    legalName: requiredText("Legal name", 120),
    tagline: requiredText("Tagline", 120),
    announcement: optionalText(200),
    phone: requiredText("Phone", 30),
    whatsapp: z
      .string()
      .trim()
      .transform((v) => v.replace(/\D/g, ""))
      .pipe(z.string().regex(/^\d{10,15}$/, "Digits with country code, e.g. 919053383383")),
    supportEmail: z.string().trim().email(),
    salesEmail: z.string().trim().email(),
    address: requiredText("Address", 300),
    instagramUrl: optionalText(200),
    facebookUrl: optionalText(200),
    gstin: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Invalid GSTIN format")
        .optional(),
    ),
    fssaiNumber: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z
        .string()
        .trim()
        .regex(/^\d{14}$/, "FSSAI licence number has 14 digits")
        .optional(),
    ),
    pricesIncludeTax: checkbox,
    defaultGstRate: gstRateField,
    showPricesToGuests: checkbox,
    orderingEnabled: checkbox,
    freeShippingMode: z.enum(["ALL_ORDERS", "ABOVE_THRESHOLD", "NONE"]),
    freeShippingThreshold: rupeesField,
    shippingFee: rupeesField,
    deliveryEstimate: requiredText("Delivery estimate", 120),
    codEnabled: checkbox,
    codFee: rupeesField,
    codMaxOrder: optionalRupeesField,
    returnsEnabled: checkbox,
    returnWindowDays: intField(0, 90),
    returnPolicy: optionalText(20_000),
  })
  .refine((s) => s.freeShippingMode !== "ABOVE_THRESHOLD" || s.freeShippingThreshold > 0, {
    message: "Set a threshold above ₹0",
    path: ["freeShippingThreshold"],
  });
