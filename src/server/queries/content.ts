import "server-only";
import { cache } from "react";
import { db } from "@/server/db";

export const getActiveBanners = cache(async () =>
  db.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
);

export const getActiveTestimonials = cache(async () =>
  db.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
);

export const getPublishedPage = cache(async (slug: string) =>
  db.page.findFirst({ where: { slug, isPublished: true } }),
);

export async function getPublishedPageSlugs() {
  return db.page.findMany({
    where: { isPublished: true },
    select: { slug: true, updatedAt: true },
  });
}
