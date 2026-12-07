import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { ProductGrid } from "@/components/store/product-grid";
import { SortSelect } from "@/components/store/sort-select";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  PRODUCT_SORTS,
  getCategories,
  getCategoryBySlug,
  getProducts,
  type ProductSort,
} from "@/server/queries/catalog";
import { getViewer } from "@/server/queries/viewer";

type SearchParams = Promise<{ category?: string; q?: string; sort?: string }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { category, q } = await searchParams;
  if (q) return { title: `Search: ${q}`, robots: { index: false } };
  const cat = category ? await getCategoryBySlug(category) : null;
  if (cat) {
    return {
      title: cat.seoTitle ?? cat.name,
      description: cat.seoDescription ?? cat.description ?? undefined,
      alternates: { canonical: `/shop?category=${cat.slug}` },
    };
  }
  return {
    title: "Shop All Products",
    description:
      "Shop A2 Gir cow Bilona ghee, charcoal-free sambrani cups and panchgavya diyas from Gauveda.",
    alternates: { canonical: "/shop" },
  };
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = params.q?.trim().slice(0, 100) || undefined;
  const sort: ProductSort = PRODUCT_SORTS.includes(params.sort as ProductSort)
    ? (params.sort as ProductSort)
    : "featured";

  const [categories, viewer] = await Promise.all([getCategories(), getViewer()]);
  const active = categories.find((c) => c.slug === params.category) ?? null;
  const products = await getProducts({ category: active?.slug, q, sort });

  const hrefFor = (slug?: string) => {
    const sp = new URLSearchParams();
    if (slug) sp.set("category", slug);
    if (q) sp.set("q", q);
    if (sort !== "featured") sp.set("sort", sort);
    const s = sp.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  return (
    <>
      <section className="bg-jute border-earth-800/10 border-b">
        <div className="container-page py-12 sm:py-16">
          <nav className="text-earth-500 mb-3 text-xs" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-earth-800">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-earth-800">{active?.name ?? "Shop"}</span>
          </nav>
          <h1 className="text-4xl font-semibold sm:text-5xl">
            {q ? `Results for “${q}”` : (active?.name ?? "All Products")}
          </h1>
          {active?.description && !q && (
            <p className="text-earth-600 mt-4 max-w-2xl text-base leading-7">
              {active.description}
            </p>
          )}
        </div>
      </section>

      <div className="container-page py-10">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 flex scrollbar-none gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <Link
              href={hrefFor()}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                !active
                  ? "border-earth-800 bg-earth-800 text-cream-50"
                  : "border-earth-800/15 text-earth-700 hover:border-earth-800/40",
              )}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={hrefFor(c.slug)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active?.id === c.id
                    ? "border-earth-800 bg-earth-800 text-cream-50"
                    : "border-earth-800/15 text-earth-700 hover:border-earth-800/40",
                )}
              >
                {c.name}
              </Link>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 lg:justify-end">
            <p className="text-earth-500 text-sm">
              {products.length} {products.length === 1 ? "product" : "products"}
            </p>
            <SortSelect value={sort} />
          </div>
        </div>

        {products.length > 0 ? (
          <ProductGrid
            products={products}
            hidePrice={viewer.hidePrice}
            wishlistIds={viewer.wishlistIds}
          />
        ) : (
          <div className="bg-cream-100 rounded-[var(--radius-card)] px-6 py-20 text-center">
            <SearchX className="text-earth-400 mx-auto h-10 w-10" />
            <h2 className="mt-4 text-2xl font-semibold">No products found</h2>
            <p className="text-earth-600 mt-2">Try a different search or browse all products.</p>
            <ButtonLink href="/shop" className="mt-6">
              Browse all products
            </ButtonLink>
          </div>
        )}
      </div>
    </>
  );
}
