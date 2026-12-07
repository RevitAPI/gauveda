import type { Metadata } from "next";
import { Heart } from "lucide-react";
import { ProductGrid } from "@/components/store/product-grid";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/server/auth/session";
import { getProductCardsByIds } from "@/server/queries/catalog";
import { getViewer } from "@/server/queries/viewer";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default async function WishlistPage() {
  await requireUser("/account/wishlist");
  const viewer = await getViewer();
  const products = await getProductCardsByIds([...viewer.wishlistIds]);

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">Wishlist</h2>
      {products.length > 0 ? (
        <ProductGrid products={products} hidePrice={false} wishlistIds={viewer.wishlistIds} />
      ) : (
        <div className="bg-cream-100 rounded-[var(--radius-card)] px-6 py-16 text-center">
          <Heart className="text-earth-400 mx-auto h-10 w-10" />
          <p className="text-earth-700 mt-4">You haven&apos;t saved anything yet.</p>
          <ButtonLink href="/shop" className="mt-6">
            Explore products
          </ButtonLink>
        </div>
      )}
    </section>
  );
}
