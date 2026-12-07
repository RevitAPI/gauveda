/**
 * Gauveda catalog & content — single source of truth for seeding.
 * Product copy is taken from the product packaging. Prices marked TODO are placeholders —
 * confirm them and update from Admin → Products.
 */
import type { Prisma } from "@prisma/client";
import { privacyPolicy, returnRefundPolicy, shippingPolicy, termsAndConditions } from "./policies";

const IMG = "/images/products";

export const categories = [
  {
    slug: "a2-desi-ghee",
    name: "A2 Desi Ghee",
    description:
      "A2 Gir cow ghee made by the cultured Bilona method — artisanally crafted in small batches. Rich aroma, grainy texture, nothing added.",
    imageUrl: `${IMG}/a2-gir-cow-ghee-500g.jpg`,
    sortOrder: 1,
    isActive: true,
    seoTitle: "A2 Gir Cow Bilona Ghee Online",
    seoDescription:
      "Buy A2 Gir cow ghee made by the cultured Bilona method, artisanally crafted in small batches in Kasumbhi, Bhiwani (Haryana).",
  },
  {
    slug: "panchagavya-crafts",
    name: "Panchagavya Crafts",
    description:
      "Charcoal-free sambrani cups and handcrafted panchgavya diyas — 100% natural, eco-friendly and biodegradable.",
    imageUrl: `${IMG}/sambrani-cups-front.jpg`,
    sortOrder: 2,
    isActive: true,
    seoTitle: "Cow Dung Sambrani Cups & Panchgavya Diyas",
    seoDescription:
      "Charcoal-free cow dung sambrani (havan) cups and handcrafted panchgavya diyas from Gauveda — natural, eco-friendly and biodegradable.",
  },
];

/** Categories from earlier drafts that no longer have products — hidden, not deleted. */
export const retiredCategorySlugs = ["pooja-essentials"];

export type SeedProduct = Omit<
  Prisma.ProductCreateInput,
  "category" | "variants" | "images" | "specs"
> & {
  category: string;
  specs: { label: string; value: string }[];
  variants: {
    name: string;
    sku: string;
    /** Selling price in ₹ */
    price: number;
    /** MRP in ₹ (omit when same as price) */
    mrp?: number;
    stock: number;
    weightGrams?: number;
  }[];
  images: { url: string; alt: string }[];
};

export const products: SeedProduct[] = [
  {
    slug: "a2-gir-cow-ghee",
    name: "A2 Gir Cow Ghee",
    category: "a2-desi-ghee",
    tagline: "Cultured Bilona Method • Small Batches",
    shortDescription:
      "Made from the milk of Gir cows using the traditional cultured Bilona method and artisanally crafted in small batches.",
    description:
      "Gauveda A2 Gir Cow Ghee is made the traditional way. Milk from Gir cows is cultured into curd, hand-churned using the **Bilona** method to separate makkhan, and then slow-cooked into golden, aromatic ghee.\n\nEvery jar is artisanally crafted in small batches at Kasumbhi, Bhiwani (Haryana) — ideal for everyday cooking, Ayurvedic preparations, and daily pooja and diya lighting.",
    highlights: [
      "Made from A2 Gir cow milk",
      "Traditional cultured Bilona method",
      "Artisanally crafted in small batches",
      "Made in India — Kasumbhi, Bhiwani (Haryana)",
    ],
    ingredients: "A2 Gir cow milk fat. Contains milk.",
    usage:
      "Use for cooking and tempering, spread on rotis, add a spoon to dal and rice, or use in pooja, havan and diya lighting.",
    storage: "Store in a cool, dry place. Do not refrigerate. Always use a dry spoon.",
    specs: [
      { label: "Net weight", value: "500 g" },
      { label: "Milk source", value: "A2 Gir cows" },
      { label: "Method", value: "Cultured Bilona" },
      { label: "Origin", value: "Kasumbhi, Bhiwani (Haryana)" },
    ],
    hsnCode: "0405",
    gstRate: 5,
    isFeatured: true,
    sortOrder: 1,
    status: "ACTIVE",
    seoTitle: "A2 Gir Cow Ghee 500g — Cultured Bilona Method",
    seoDescription:
      "Gauveda A2 Gir Cow Ghee, made by the cultured Bilona method and artisanally crafted in small batches. 500 g glass jar.",
    variants: [
      // TODO: confirm selling price and MRP
      {
        name: "500 g",
        sku: "GV-GIR-GHEE-500",
        price: 1299,
        mrp: 1499,
        stock: 50,
        weightGrams: 800,
      },
    ],
    images: [
      {
        url: `${IMG}/a2-gir-cow-ghee-500g.jpg`,
        alt: "Gauveda A2 Gir Cow Ghee 500 g jar — front and back label",
      },
      {
        url: `${IMG}/a2-gir-cow-ghee-nutrition.jpg`,
        alt: "Gauveda A2 ghee jar with nutrition facts label",
      },
    ],
  },
  {
    slug: "gauveda-sambrani-cups",
    name: "Gauveda Sambrani Cups",
    category: "panchagavya-crafts",
    tagline: "Divine Fragrance for a Pure & Positive Home",
    shortDescription:
      "100% natural cow dung havan cups made with pure desi cow dung & guggul. Charcoal-free and eco-friendly.",
    description:
      "Bring home the divine aura of ancient Vedic rituals with **Gauveda Sambrani Cups**. Handcrafted using pure desi cow dung, natural herbs, and aromatic resins like guggul and loban, these cups are designed to purify your living space, drive away negative energies, and create a serene, meditative environment.\n\n100% charcoal-free and eco-friendly.",
    highlights: [
      "Charcoal-free",
      "Made with pure desi cow dung & guggul",
      "Air purification",
      "Mosquito repellent properties",
      "Ideal for daily pooja, meditation and hawan",
      "Natural fragrance creates positive energy",
    ],
    ingredients: "Pure desi cow dung, natural herbs, and aromatic resins like guggul and loban.",
    usage:
      "1. Hold the rim of the sambrani cup and light the outer edge using a matchstick or lighter.\n2. Allow it to flame for a few seconds until the edge glows evenly, then gently blow out the flame.\n3. Place the cup on a heat-resistant metal/clay stand or burner plate.\n4. Let the purifying smoke infuse your home with sacred fragrances.\n\n**Caution:** Keep away from flammable materials. Place on a fireproof surface and ensure proper room ventilation. Keep out of reach of children. For external ritual use only.",
    storage: "Store in a cool, dry place in the original box.",
    specs: [
      { label: "Net content", value: "12 N (12 pieces)" },
      { label: "Charcoal", value: "None — 100% charcoal-free" },
      { label: "Packaging", value: "Printed carton" },
      { label: "Country of origin", value: "India" },
    ],
    isFeatured: true,
    sortOrder: 2,
    status: "ACTIVE",
    seoTitle: "Gauveda Sambrani Cups — Charcoal-free Cow Dung Havan Cups (12)",
    seoDescription:
      "100% natural cow dung sambrani (havan) cups with guggul and loban. Charcoal-free, eco-friendly. Pack of 12 cups.",
    variants: [
      { name: "Pack of 12 Cups", sku: "GV-SAMBRANI-12", price: 249, stock: 150, weightGrams: 300 },
    ],
    images: [
      { url: `${IMG}/sambrani-cups-front.jpg`, alt: "Gauveda Sambrani Cups box — front" },
      { url: `${IMG}/sambrani-cups-all-panels.jpg`, alt: "Gauveda Sambrani Cups box — all panels" },
      {
        url: `${IMG}/sambrani-cups-box-layout.jpg`,
        alt: "Gauveda Sambrani Cups box — directions, caution and key benefits",
      },
      {
        url: `${IMG}/sambrani-cups-box-layout-detailed.jpg`,
        alt: "Gauveda Sambrani Cups box — full layout",
      },
    ],
  },
  {
    slug: "panchgavya-diyas",
    name: "Panchgavya Diyas",
    category: "panchagavya-crafts",
    tagline: "100% Natural • Eco-Friendly • Biodegradable",
    shortDescription:
      "Traditional handcrafted diyas for Diwali, festivals and daily pooja. 100% natural, eco-friendly and biodegradable. Pack of 25.",
    description:
      "Light up your festivals the traditional way with **Gauveda Panchgavya Diyas** — handcrafted oil lamps for Diwali, festivals and your daily pooja.\n\nEvery diya is 100% natural, eco-friendly and biodegradable, so your celebrations stay pure for your home and gentle on the earth.",
    highlights: [
      "Traditional handcrafted diyas",
      "100% natural",
      "Eco-friendly & biodegradable",
      "Ideal for Diwali, festivals and daily pooja",
      "Pack of 25 pieces",
    ],
    usage:
      "Place on a heat-safe plate, add ghee or oil and a cotton wick, and light. Never leave a lit diya unattended.",
    storage: "Keep dry until use.",
    specs: [
      { label: "Pack size", value: "25 pieces" },
      { label: "Country of origin", value: "India" },
    ],
    isFeatured: true,
    sortOrder: 3,
    status: "ACTIVE",
    seoTitle: "Panchgavya Diyas — Handcrafted Eco-friendly Diyas (Pack of 25)",
    seoDescription:
      "Traditional handcrafted Panchgavya diyas — 100% natural, eco-friendly and biodegradable. Pack of 25 for Diwali and daily pooja.",
    variants: [
      // TODO: confirm selling price and MRP
      { name: "Pack of 25", sku: "GV-DIYA-25", price: 299, mrp: 349, stock: 200, weightGrams: 900 },
    ],
    images: [
      {
        url: `${IMG}/panchgavya-diyas-pack-of-25.jpg`,
        alt: "Gauveda Panchgavya Diyas — pack of 25",
      },
    ],
  },
];

export const banners = [
  {
    eyebrow: "Pure by Nature • Sacred by Tradition",
    title: "Honoring Divine Traditions with Pure Panchagavya & A2 Bilona Ghee",
    subtitle:
      "Handcrafted with reverence from indigenous Indian cows. Bringing purity, sustainability, and spirituality directly into your home.",
    imageUrl:
      "https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=2000&q=80&auto=format&fit=crop",
    ctaLabel: "Shop A2 Ghee",
    ctaHref: "/shop?category=a2-desi-ghee",
    secondaryCtaLabel: "Explore Sacred Crafts",
    secondaryCtaHref: "/shop?category=panchagavya-crafts",
    sortOrder: 1,
  },
  {
    eyebrow: "The Vedic Bilona Method",
    title: "A2 Gir cow ghee, crafted in small batches",
    subtitle: "Cultured, hand-churned and slow-cooked — just the way our grandmothers made it.",
    imageUrl:
      "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=2000&q=80&auto=format&fit=crop",
    ctaLabel: "Shop A2 Gir Cow Ghee",
    ctaHref: "/products/a2-gir-cow-ghee",
    sortOrder: 2,
  },
  {
    eyebrow: "Charcoal-Free • 100% Natural",
    title: "Sambrani cups for a pure & positive home",
    subtitle:
      "Pure desi cow dung, guggul and loban — divine fragrance for your daily pooja and meditation.",
    imageUrl:
      "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=2000&q=80&auto=format&fit=crop",
    ctaLabel: "Shop Sambrani Cups",
    ctaHref: "/products/gauveda-sambrani-cups",
    secondaryCtaLabel: "Panchgavya Diyas",
    secondaryCtaHref: "/products/panchgavya-diyas",
    sortOrder: 3,
  },
];

export const testimonials = [
  {
    name: "Sunita R.",
    location: "New Delhi",
    quote:
      "The aroma of Gauveda A2 Ghee reminds me of pure village ghee. The Gobar Diyas burned cleanly and dissolved seamlessly into our garden!",
    rating: 5,
    sortOrder: 1,
  },
];

export const ourStoryContent = `## Pure by Nature • Sacred by Tradition

At **Gauveda Enterprises**, we are committed to reviving the ancient Indian heritage of Panchagavya and indigenous cow protection. Located in Kasumbhi (Bhiwani), Haryana, we blend age-old Ayurvedic traditions with sustainable practices to create products that nurture your health and sanctify your home.

Inspired by the revered status of the Gau Mata in Vedic culture, our products are non-toxic, chemical-free, and crafted with deep respect for nature.

## Sun-Dried & Sacredly Crafted

Every Gauveda craft — from our sambrani cups to our panchgavya diyas — is handmade using natural ingredients and sun-dried the traditional way. This sustainable process respects nature while generating local rural employment in Haryana.`;

export const pages = [
  {
    slug: "our-story",
    title: "Our Story",
    seoDescription:
      "Gauveda Enterprises revives the ancient Indian heritage of Panchagavya and indigenous cow protection from Kasumbhi, Bhiwani (Haryana).",
    content: ourStoryContent,
  },
  shippingPolicy,
  privacyPolicy,
  termsAndConditions,
];

export const returnPolicy = returnRefundPolicy.content;

/** Map a seed product's variants to Prisma create input (₹ → paise). */
export function variantCreateData(variants: SeedProduct["variants"]) {
  return variants.map((v, i) => ({
    name: v.name,
    sku: v.sku,
    pricePaise: v.price * 100,
    mrpPaise: v.mrp ? v.mrp * 100 : null,
    stock: v.stock,
    weightGrams: v.weightGrams,
    isDefault: i === 0,
    sortOrder: i,
  }));
}
