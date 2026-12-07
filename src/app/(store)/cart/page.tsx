import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowRight, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { CartLineControls } from "@/components/store/cart-line-controls";
import { SummaryRows } from "@/components/store/order-summary";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { computeTotals } from "@/lib/pricing";
import { formatPrice } from "@/lib/utils";
import { getCartLines } from "@/server/cart";
import { getSettings } from "@/server/queries/settings";

export const metadata: Metadata = { title: "Your Cart", robots: { index: false } };

export default async function CartPage() {
  const [lines, settings] = await Promise.all([getCartLines(), getSettings()]);
  if (!settings.orderingEnabled) redirect("/shop");

  const purchasable = lines.filter((l) => !l.unavailable);
  const totals = computeTotals({
    lines: purchasable.map((l) => ({
      unitPricePaise: l.unitPricePaise,
      quantity: Math.min(l.quantity, l.stock),
      gstRate: l.gstRate ?? settings.defaultGstRate,
    })),
    settings,
  });
  const hasIssues = lines.some((l) => l.unavailable || l.overStock);
  const threshold = settings.freeShippingThresholdPaise;
  const progress =
    settings.freeShippingMode === "ABOVE_THRESHOLD" && threshold > 0
      ? Math.min(100, Math.round((totals.subtotalPaise / threshold) * 100))
      : null;

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-semibold sm:text-4xl">Your cart</h1>

      {lines.length === 0 ? (
        <div className="bg-cream-100 mt-8 rounded-[var(--radius-card)] px-6 py-20 text-center">
          <ShoppingBag className="text-earth-400 mx-auto h-10 w-10" />
          <p className="text-earth-900 mt-4 text-lg font-semibold">Your cart is empty</p>
          <p className="text-earth-600 mt-1">Pure ghee and sacred crafts are waiting for you.</p>
          <ButtonLink href="/shop" className="mt-6">
            Start shopping
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0 space-y-4">
            {progress !== null && (
              <div className="border-earth-800/10 rounded-2xl border bg-white p-4">
                <p className="text-earth-800 flex items-center gap-2 text-sm">
                  <Truck className="text-leaf-600 h-4 w-4" />
                  {totals.freeShippingGapPaise > 0 ? (
                    <>
                      Add <strong>{formatPrice(totals.freeShippingGapPaise)}</strong> more for FREE
                      delivery
                    </>
                  ) : (
                    <strong className="text-leaf-700">You&apos;ve unlocked FREE delivery!</strong>
                  )}
                </p>
                <div className="bg-cream-200 mt-3 h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-leaf-600 h-full rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <ul className="divide-earth-800/10 border-earth-800/10 divide-y rounded-2xl border bg-white">
              {lines.map((l) => (
                <li key={l.variantId} className="flex gap-4 p-4">
                  <Link
                    href={`/products/${l.productSlug}`}
                    className="bg-cream-100 relative h-24 w-24 shrink-0 overflow-hidden rounded-xl"
                  >
                    {l.imageUrl && (
                      <SmartImage
                        src={l.imageUrl}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${l.productSlug}`}
                          className="text-earth-900 font-semibold hover:underline"
                        >
                          {l.productName}
                        </Link>
                        <p className="text-earth-500 text-sm">{l.variantName}</p>
                      </div>
                      <p className="text-earth-900 font-semibold">
                        {formatPrice(l.unitPricePaise * l.quantity)}
                      </p>
                    </div>
                    <p className="text-earth-500 mt-1 text-xs">
                      {formatPrice(l.unitPricePaise)} each
                    </p>
                    {l.unavailable && (
                      <p className="text-kumkum-600 mt-2 flex items-center gap-1.5 text-xs font-medium">
                        <AlertTriangle className="h-3.5 w-3.5" /> No longer available — please
                        remove
                      </p>
                    )}
                    {l.overStock && (
                      <p className="text-kumkum-600 mt-2 flex items-center gap-1.5 text-xs font-medium">
                        <AlertTriangle className="h-3.5 w-3.5" /> Only {l.stock} left — please
                        reduce the quantity
                      </p>
                    )}
                    <div className="mt-3">
                      <CartLineControls
                        variantId={l.variantId}
                        quantity={l.quantity}
                        max={l.stock}
                        unavailable={l.unavailable}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href="/shop"
              className="text-leaf-600 inline-block text-sm font-medium hover:underline"
            >
              ← Continue shopping
            </Link>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border-earth-800/10 rounded-2xl border bg-white p-6">
              <h2 className="mb-4 font-sans text-lg font-semibold">Order summary</h2>
              <SummaryRows
                totals={totals}
                pricesIncludeTax={settings.pricesIncludeTax}
                shippingPending
              />
              {hasIssues ? (
                <p className="text-kumkum-600 mt-5 text-sm">
                  Please fix the highlighted items to continue.
                </p>
              ) : (
                <ButtonLink href="/checkout" size="lg" className="mt-6 w-full">
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              )}
              <p className="text-earth-500 mt-4 flex items-center justify-center gap-1.5 text-xs">
                <ShieldCheck className="h-3.5 w-3.5" /> Coupons can be applied at checkout
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
