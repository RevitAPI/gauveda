import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FileText } from "lucide-react";
import { MarkPaidButton, OrderUpdateForm } from "@/components/admin/order-update-form";
import { PageHeader, Panel } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/icons";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order-status-badge";
import { OrderProgress } from "@/components/order-timeline";
import { SummaryRows } from "@/components/store/order-summary";
import { buttonClasses } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { formatPhone } from "@/lib/identifier";
import { NEXT_STATUSES, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import { formatDateTime, formatPrice, whatsappLink } from "@/lib/utils";
import { markOrderPaidAction, updateOrderAction } from "@/server/actions/admin/orders";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: true,
      history: { orderBy: { createdAt: "desc" } },
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });
  if (!order) notFound();

  const waText = `Namaste ${order.shipName}, this is Gauveda regarding your order ${order.orderNumber}.`;

  return (
    <>
      <PageHeader title={`Order ${order.orderNumber}`} backHref="/admin/orders" />
      <div className="-mt-3 mb-6 flex flex-wrap items-center gap-3">
        <OrderStatusBadge status={order.status} />
        <PaymentStatusBadge status={order.paymentStatus} />
        <span className="text-earth-500 text-sm">Placed {formatDateTime(order.placedAt)}</span>
        <Link
          href={`/invoice/${order.orderNumber}`}
          target="_blank"
          className={buttonClasses({ variant: "outline", size: "sm", className: "ml-auto" })}
        >
          <FileText className="h-4 w-4" /> Invoice / packing slip
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel>
            <OrderProgress status={order.status} history={[...order.history].reverse()} />
          </Panel>

          <Panel title="Items">
            <ul className="divide-earth-800/5 -my-2 divide-y">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3">
                  <span className="bg-cream-100 relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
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
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="text-earth-900 block font-medium">{i.productName}</span>
                    <span className="text-earth-500">
                      {i.variantName} · SKU {i.sku} · {i.quantity} × {formatPrice(i.unitPricePaise)}
                    </span>
                  </span>
                  <span className="font-medium">{formatPrice(i.lineTotalPaise)}</span>
                </li>
              ))}
            </ul>
            <div className="border-earth-800/10 mt-4 border-t pt-4">
              <SummaryRows
                totals={order}
                pricesIncludeTax={order.pricesIncludeTax}
                couponCode={order.couponCode}
              />
            </div>
          </Panel>

          <Panel title="History">
            <ol className="space-y-3 text-sm">
              {order.history.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <span className="bg-earth-800/20 mt-1.5 h-2 w-2 shrink-0 rounded-full" />
                  <span>
                    <span className="text-earth-900 font-medium">
                      {ORDER_STATUS_LABEL[h.status]}
                    </span>
                    <span className="text-earth-500">
                      {" "}
                      · {formatDateTime(h.createdAt)} · {h.actor}
                    </span>
                    {h.note && <span className="text-earth-700 block">{h.note}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Update order">
            <OrderUpdateForm
              action={updateOrderAction.bind(null, order.id)}
              current={order.status}
              nextStatuses={NEXT_STATUSES[order.status]}
              shipping={{
                courierName: order.courierName ?? "",
                trackingNumber: order.trackingNumber ?? "",
                trackingUrl: order.trackingUrl ?? "",
              }}
            />
          </Panel>

          <Panel title="Payment">
            <p className="text-sm">
              {PAYMENT_METHOD_LABEL[order.paymentMethod]} ·{" "}
              <strong>{formatPrice(order.totalPaise)}</strong>
            </p>
            <div className="mt-3 flex items-center justify-between">
              <PaymentStatusBadge status={order.paymentStatus} />
              {order.paymentStatus !== "PAID" && order.status !== "CANCELLED" && (
                <MarkPaidButton action={markOrderPaidAction.bind(null, order.id)} />
              )}
            </div>
          </Panel>

          <Panel title="Customer & delivery">
            <div className="space-y-3 text-sm">
              <p>
                <span className="text-earth-900 font-medium">{order.shipName}</span>
                <br />
                {order.shipLine1}
                {order.shipLine2 && `, ${order.shipLine2}`}
                {order.shipLandmark && ` (near ${order.shipLandmark})`}
                <br />
                {order.shipCity}, {order.shipState} – {order.shipPincode}
              </p>
              <p className="flex flex-wrap items-center gap-3">
                <a href={`tel:+${order.shipPhone}`} className="hover:underline">
                  {formatPhone(order.shipPhone)}
                </a>
                <a
                  href={whatsappLink(order.shipPhone, waText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1f9e4f]"
                >
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              </p>
              {order.customerNote && (
                <p className="bg-ghee-300/20 rounded-lg p-3">
                  <span className="text-earth-500 block text-xs">Customer note</span>
                  {order.customerNote}
                </p>
              )}
              <p className="text-earth-500 border-earth-800/10 border-t pt-3 text-xs">
                Account: {order.user.name ?? "—"} ·{" "}
                {order.user.email ?? formatPhone(order.user.phone)}
              </p>
              {order.trackingUrl && (
                <a
                  href={order.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-leaf-600 inline-flex items-center gap-1 text-xs font-medium hover:underline"
                >
                  Open tracking page <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
