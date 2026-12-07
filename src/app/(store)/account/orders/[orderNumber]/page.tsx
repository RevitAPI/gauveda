import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink, FileText, Truck } from "lucide-react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order-status-badge";
import { OrderProgress } from "@/components/order-timeline";
import { CancelOrderButton, ReorderButton } from "@/components/store/order-actions";
import { SummaryRows } from "@/components/store/order-summary";
import { buttonClasses } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { customerCanCancel, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

type Params = Promise<{ orderNumber: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Order ${orderNumber}`, robots: { index: false } };
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ placed?: string }>;
}) {
  const [{ orderNumber }, { placed }] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/account/orders/${orderNumber}`);
  const order = await db.order.findFirst({
    where: { orderNumber, userId: user.id },
    include: {
      items: { include: { product: { select: { slug: true } } } },
      history: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  return (
    <section className="space-y-6">
      {placed && (
        <div className="border-leaf-100 bg-leaf-50 flex gap-4 rounded-2xl border p-5">
          <CheckCircle2 className="text-leaf-600 h-8 w-8 shrink-0" />
          <div>
            <p className="text-earth-900 text-lg font-semibold">Thank you! Your order is placed.</p>
            <p className="text-earth-600 text-sm">
              Order <strong>{order.orderNumber}</strong> · Pay {formatPrice(order.totalPaise)}{" "}
              {order.paymentMethod === "COD" ? "on delivery" : ""}. We&apos;ll confirm and share
              tracking details soon.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/account/orders" className="text-earth-500 hover:text-earth-800 text-sm">
            ← All orders
          </Link>
          <h2 className="mt-1 flex flex-wrap items-center gap-3 text-2xl font-semibold">
            {order.orderNumber} <OrderStatusBadge status={order.status} />
          </h2>
          <p className="text-earth-500 text-sm">Placed {formatDateTime(order.placedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/invoice/${order.orderNumber}`}
            target="_blank"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            <FileText className="h-4 w-4" /> Invoice
          </Link>
          <ReorderButton orderNumber={order.orderNumber} />
          {customerCanCancel(order.status) && <CancelOrderButton orderNumber={order.orderNumber} />}
        </div>
      </div>

      <div className="border-earth-800/10 rounded-2xl border bg-white p-6">
        <OrderProgress status={order.status} history={order.history} />
        {order.trackingNumber && (
          <div className="bg-cream-50 border-earth-800/10 mt-6 flex flex-wrap items-center gap-3 rounded-xl border p-4 text-sm">
            <Truck className="text-leaf-600 h-5 w-5" />
            <span>
              Shipped via <strong>{order.courierName ?? "courier"}</strong> · Tracking no.{" "}
              <strong className="font-mono">{order.trackingNumber}</strong>
            </span>
            {order.trackingUrl && (
              <a
                href={order.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-leaf-600 ml-auto inline-flex items-center gap-1 font-medium hover:underline"
              >
                Track shipment <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="border-earth-800/10 rounded-2xl border bg-white p-6">
          <h3 className="mb-2 font-sans font-semibold">Items</h3>
          <ul className="divide-earth-800/5 divide-y">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-3">
                <span className="bg-cream-100 relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                  {i.imageUrl && (
                    <SmartImage
                      src={i.imageUrl}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  {i.product ? (
                    <Link
                      href={`/products/${i.product.slug}`}
                      className="text-earth-900 font-medium hover:underline"
                    >
                      {i.productName}
                    </Link>
                  ) : (
                    <span className="text-earth-900 font-medium">{i.productName}</span>
                  )}
                  <span className="text-earth-500 block text-sm">
                    {i.variantName} · {i.quantity} × {formatPrice(i.unitPricePaise)}
                  </span>
                </span>
                <span className="text-earth-900 font-medium">{formatPrice(i.lineTotalPaise)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <div className="border-earth-800/10 rounded-2xl border bg-white p-6">
            <h3 className="mb-4 font-sans font-semibold">Payment</h3>
            <SummaryRows
              totals={order}
              pricesIncludeTax={order.pricesIncludeTax}
              couponCode={order.couponCode}
            />
            <p className="text-earth-600 mt-4 flex items-center justify-between text-sm">
              {PAYMENT_METHOD_LABEL[order.paymentMethod]}
              <PaymentStatusBadge status={order.paymentStatus} />
            </p>
          </div>
          <div className="border-earth-800/10 rounded-2xl border bg-white p-6 text-sm">
            <h3 className="mb-2 font-sans font-semibold">Delivery address</h3>
            <p className="text-earth-900 font-medium">{order.shipName}</p>
            <p className="text-earth-600">
              {order.shipLine1}
              {order.shipLine2 && `, ${order.shipLine2}`}
              {order.shipLandmark && ` (near ${order.shipLandmark})`}
              <br />
              {order.shipCity}, {order.shipState} – {order.shipPincode}
              <br />
              Phone: +91 {order.shipPhone.replace(/^91/, "")}
            </p>
            {order.customerNote && (
              <p className="text-earth-500 mt-3 text-xs">Note: {order.customerNote}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
