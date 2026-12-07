import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";

export const PRODUCT_SORTS = ["featured", "price-asc", "price-desc", "newest"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

const cardInclude = {
  category: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 2 },
  variants: { where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { pricePaise: "asc" }] },
} satisfies Prisma.ProductInclude;

type CardRow = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  category: { name: string; slug: string };
  image: { url: string; alt: string } | null;
  hoverImage: { url: string; alt: string } | null;
  pricePaise: number | null;
  mrpPaise: number | null;
  variantCount: number;
  inStock: boolean;
  isFeatured: boolean;
};

function toCard(p: CardRow): ProductCard {
  const cheapest = [...p.variants].sort((a, b) => a.pricePaise - b.pricePaise)[0];
  const [first, second] = p.images;
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    tagline: p.tagline,
    category: p.category,
    image: first ? { url: first.url, alt: first.alt ?? p.name } : null,
    hoverImage: second ? { url: second.url, alt: second.alt ?? p.name } : null,
    pricePaise: cheapest?.pricePaise ?? null,
    mrpPaise: cheapest?.mrpPaise ?? null,
    variantCount: p.variants.length,
    inStock: p.variants.some((v) => v.stock > 0),
    isFeatured: p.isFeatured,
  };
}

export const getCategories = cache(async () =>
  db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: { where: { status: "ACTIVE" } } } },
    },
  }),
);

export const getCategoryBySlug = cache(async (slug: string) =>
  db.category.findFirst({ where: { slug, isActive: true } }),
);

export type ProductQuery = {
  category?: string;
  q?: string;
  sort?: ProductSort;
  featured?: boolean;
  take?: number;
};

export async function getProducts({
  category,
  q,
  sort = "featured",
  featured,
  take,
}: ProductQuery = {}): Promise<ProductCard[]> {
  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    category: { isActive: true, ...(category ? { slug: category } : {}) },
    ...(featured ? { isFeatured: true } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { tagline: { contains: q, mode: "insensitive" } },
            { shortDescription: { contains: q, mode: "insensitive" } },
            { category: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "newest"
      ? [{ createdAt: "desc" }]
      : [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }];

  const rows = await db.product.findMany({ where, orderBy, include: cardInclude, take });
  const cards = rows.map(toCard);

  // Price sorting is done in memory: price lives on variants and the catalog is small.
  if (sort === "price-asc" || sort === "price-desc") {
    const dir = sort === "price-asc" ? 1 : -1;
    cards.sort((a, b) => dir * ((a.pricePaise ?? Infinity) - (b.pricePaise ?? Infinity)));
  }
  return cards;
}

export const getProductBySlug = cache(async (slug: string) => {
  const product = await db.product.findFirst({
    where: { slug, status: "ACTIVE", category: { isActive: true } },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { pricePaise: "asc" }],
      },
    },
  });
  if (!product) return null;
  return { ...product, gstRate: product.gstRate === null ? null : Number(product.gstRate) };
});

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

export async function getRelatedProducts(productId: string, categoryId: string, take = 4) {
  const rows = await db.product.findMany({
    where: { status: "ACTIVE", categoryId, id: { not: productId } },
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    include: cardInclude,
    take,
  });
  if (rows.length < take) {
    const more = await db.product.findMany({
      where: {
        status: "ACTIVE",
        id: { notIn: [productId, ...rows.map((r) => r.id)] },
        category: { isActive: true },
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
      include: cardInclude,
      take: take - rows.length,
    });
    rows.push(...more);
  }
  return rows.map(toCard);
}

export async function getProductCardsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await db.product.findMany({
    where: { id: { in: ids }, status: "ACTIVE" },
    include: cardInclude,
  });
  return rows.map(toCard);
}

export async function getAllProductSlugs() {
  return db.product.findMany({
    where: { status: "ACTIVE" },
    select: { slug: true, updatedAt: true },
  });
}
