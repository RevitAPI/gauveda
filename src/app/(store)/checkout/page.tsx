import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/store/checkout-form";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { quoteCheckout } from "@/server/orders";
import { paymentOptions } from "@/server/payments";
import { getSettings } from "@/server/queries/settings";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const settings = await getSettings();
  if (!settings.orderingEnabled) redirect("/shop");

  const [quote, addresses] = await Promise.all([
    quoteCheckout({ userId: user.id, paymentMethod: "COD" }),
    db.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    }),
  ]);
  if (quote.lines.length === 0) redirect("/cart");

  const { lines: _l, freeShippingGapPaise: _g, ...totals } = quote.totals;

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-semibold sm:text-4xl">Checkout</h1>
      <CheckoutForm
        addresses={addresses}
        userDefaults={{ fullName: user.name, phone: user.phone }}
        lines={quote.lines.map((l) => ({
          variantId: l.variantId,
          name: l.productName,
          variantName: l.variantName,
          imageUrl: l.imageUrl,
          quantity: l.quantity,
          lineTotalPaise: l.unitPricePaise * l.quantity,
        }))}
        initialTotals={totals}
        issues={quote.issues}
        pricesIncludeTax={settings.pricesIncludeTax}
        paymentOptions={paymentOptions(settings, quote.totals.totalPaise)}
      />
    </div>
  );
}
