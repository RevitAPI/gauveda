import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { discountPercent } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/server/queries/catalog";
import { Price } from "./price";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  hidePrice,
  wishlisted,
  priority,
}: {
  product: ProductCardData;
  hidePrice: boolean;
  wishlisted: boolean;
  priority?: boolean;
}) {
  const off = discountPercent(product.pricePaise ?? 0, product.mrpPaise);
  const href = `/products/${product.slug}`;

  return (
    <article className="group relative flex flex-col">
      <div className="bg-cream-100 relative aspect-square overflow-hidden rounded-[var(--radius-card)]">
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          {product.image ? (
            <SmartImage
              src={product.image.url}
              alt={product.image.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="text-earth-400 flex h-full items-center justify-center text-sm">
              No image
            </div>
          )}
        </Link>
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {!hidePrice && off !== null && <Badge tone="green">{off}% off</Badge>}
          {!product.inStock && <Badge tone="dark">Out of stock</Badge>}
        </div>
        <WishlistButton
          productId={product.id}
          initial={wishlisted}
          className="absolute top-3 right-3"
        />
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1 px-0.5">
        <p className="text-leaf-600 text-[11px] font-semibold tracking-wider uppercase">
          {product.category.name}
        </p>
        <h3 className="text-earth-900 font-sans text-[15px] leading-snug font-semibold">
          <Link href={href} className="hover:text-earth-600">
            {product.name}
          </Link>
        </h3>
        {product.tagline && (
          <p className="text-earth-500 line-clamp-1 text-xs">{product.tagline}</p>
        )}
        <Price
          className="mt-auto pt-1.5"
          pricePaise={product.pricePaise}
          mrpPaise={product.mrpPaise}
          hidden={hidePrice}
          loginHref={`/login?next=${encodeURIComponent(href)}`}
          prefix={product.variantCount > 1 ? "From" : undefined}
        />
      </div>
    </article>
  );
}
