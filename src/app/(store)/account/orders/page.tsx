import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { formatDate, formatPrice } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "My Orders", robots: { index: false } };

export default async function OrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { placedAt: "desc" },
    include: { items: { select: { imageUrl: true, productName: true, quantity: true } } },
    take: 50,
  });

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">My orders</h2>
      {orders.length === 0 ? (
        <div className="bg-cream-100 rounded-[var(--radius-card)] px-6 py-16 text-center">
          <Package className="text-earth-400 mx-auto h-10 w-10" />
          <p className="text-earth-900 mt-4 font-semibold">No orders yet</p>
          <p className="text-earth-600 mt-1 text-sm">
            Your orders and their delivery status will appear here.
          </p>
          <ButtonLink href="/shop" className="mt-6">
            Start shopping
          </ButtonLink>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => {
            const count = o.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <li key={o.id}>
                <Link
                  href={`/account/orders/${o.orderNumber}`}
                  className="border-earth-800/10 hover:border-earth-800/30 flex items-center gap-4 rounded-2xl border bg-white p-4 transition-colors"
                >
                  <div className="flex -space-x-3">
                    {o.items.slice(0, 3).map((i, idx) => (
                      <span
                        key={idx}
                        className="bg-cream-100 relative h-14 w-14 overflow-hidden rounded-xl border-2 border-white"
                      >
                        {i.imageUrl && (
                          <SmartImage
                            src={i.imageUrl}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-earth-900 font-semibold">{o.orderNumber}</span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <p className="text-earth-500 mt-1 text-sm">
                      {formatDate(o.placedAt)} · {count} item{count === 1 ? "" : "s"} ·{" "}
                      {formatPrice(o.totalPaise)}
                    </p>
                  </div>
                  <ChevronRight className="text-earth-400 h-5 w-5 shrink-0" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
