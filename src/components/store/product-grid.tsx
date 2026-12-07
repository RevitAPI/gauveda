import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/server/queries/catalog";
import { ProductCard } from "./product-card";

export function ProductGrid({
  products,
  hidePrice,
  wishlistIds,
}: {
  products: ProductCardData[];
  hidePrice: boolean;
  wishlistIds: Set<string>;
}) {
  // Small catalogs look better without a trailing gap in a 4-column row.
  const lgCols = products.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return (
    <div className={cn("grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6", lgCols)}>
      {products.map((p, i) => (
        <ProductCard
          key={p.id}
          product={p}
          hidePrice={hidePrice}
          wishlisted={wishlistIds.has(p.id)}
          priority={i < 4}
        />
      ))}
    </div>
  );
}
