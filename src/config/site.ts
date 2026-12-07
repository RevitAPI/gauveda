/** Static brand configuration. Editable store details (phone, address…) live in StoreSettings. */
export const siteConfig = {
  name: "Gauveda",
  tagline: "Pure by Nature • Sacred by Tradition",
  description:
    "A2 Gir cow Bilona ghee, charcoal-free cow dung sambrani cups and handcrafted panchgavya diyas — made in Kasumbhi, Bhiwani (Haryana).",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  keywords: [
    "A2 Bilona Ghee Online",
    "A2 Gir cow ghee",
    "Cow dung sambrani cups",
    "Charcoal-free havan cups",
    "Guggul sambrani",
    "Panchgavya diyas",
    "Eco-friendly diyas",
    "Panchagavya products",
  ],
} as const;
