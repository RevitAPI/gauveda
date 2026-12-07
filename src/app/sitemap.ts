import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";
import { getAllProductSlugs, getCategories } from "@/server/queries/catalog";
import { getPublishedPageSlugs } from "@/server/queries/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, pages] = await Promise.all([
    getAllProductSlugs(),
    getCategories(),
    getPublishedPageSlugs(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = ["/", "/shop", "/contact", "/policies/returns"].map(
    (path) => ({
      url: absoluteUrl(path),
      changeFrequency: "weekly",
      priority: path === "/" ? 1 : 0.7,
    }),
  );

  return [
    ...staticRoutes,
    ...categories.map((c) => ({
      url: absoluteUrl(`/shop?category=${c.slug}`),
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...pages.map((p) => ({
      url: absoluteUrl(p.slug === "our-story" ? "/our-story" : `/policies/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
