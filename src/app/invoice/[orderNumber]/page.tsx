import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/orders";
import { formatDate, formatPrice } from "@/lib/utils";
import { getCurrentAdmin, getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getSettings } from "@/server/queries/settings";

export const dynamic = "force-dynamic";

type Params = Promise<{ orderNumber: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Invoice ${orderNumber}`, robots: { index: false } };
}

/** Printable invoice / packing slip. Visible to the ordering customer and to admins. */
export default async function InvoicePage({ params }: { params: Params }) {
  const { orderNumber } = await params;
  const [admin, user, settings] = await Promise.all([
    getCurrentAdmin(),
    getCurrentUser(),
    getSettings(),
  ]);
  if (!admin && !user) redirect(`/login?next=/invoice/${orderNumber}`);

  const order = await db.order.findFirst({
    where: { orderNumber, ...(admin ? {} : { userId: user!.id }) },
    include: { items: true },
  });
  if (!order) notFound();

  const isTaxInvoice = Boolean(settings.gstin);
  const goodsAfterDiscount = order.subtotalPaise - order.discountPaise;

  return (
    <main className="mx-auto max-w-3xl bg-white p-8 text-sm text-black print:p-0">
      <div className="mb-6 flex justify-end print:hidden">
        <PrintButton />
      </div>

      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-black/20 pb-6">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element -- print layout */}
          <img src="/images/logo-full.png" alt="Gauveda" className="mb-2 h-20 w-auto" />
          <p className="font-semibold">{settings.legalName}</p>
          <p className="max-w-xs text-black/70">{settings.address}</p>
          <p className="text-black/70">
            {settings.phone} · {settings.supportEmail}
          </p>
          {settings.gstin && <p className="mt-1">GSTIN: {settings.gstin}</p>}
          {settings.fssaiNumber && <p>FSSAI Lic. No.: {settings.fssaiNumber}</p>}
        </div>
        <div className="text-right">
          <h1 className="font-sans text-xl font-bold tracking-wide uppercase">
            {isTaxInvoice ? "Tax Invoice" : "Order Invoice"}
          </h1>
          <p className="mt-2">
            Order no.: <strong>{order.orderNumber}</strong>
          </p>
          <p>Order date: {formatDate(order.placedAt)}</p>
          <p>
            Payment: {PAYMENT_METHOD_LABEL[order.paymentMethod]} (
            {PAYMENT_STATUS_LABEL[order.paymentStatus]})
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-6 border-b border-black/20 py-6">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-black/60 uppercase">
            Ship to
          </p>
          <p className="font-semibold">{order.shipName}</p>
          <p>
            {order.shipLine1}
            {order.shipLine2 && `, ${order.shipLine2}`}
            {order.shipLandmark && ` (near ${order.shipLandmark})`}
          </p>
          <p>
            {order.shipCity}, {order.shipState} – {order.shipPincode}
          </p>
          <p>Phone: +91 {order.shipPhone.replace(/^91/, "")}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-black/60 uppercase">
            Place of supply
          </p>
          <p>{order.shipState}</p>
          {order.trackingNumber && (
            <>
              <p className="mt-3 mb-1 text-xs font-semibold tracking-wider text-black/60 uppercase">
                Shipment
              </p>
              <p>
                {order.courierName} · {order.trackingNumber}
              </p>
            </>
          )}
        </div>
      </section>

      <table className="mt-6 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-black/30 text-xs uppercase">
            <th className="py-2 pr-2">#</th>
            <th className="py-2 pr-2">Item</th>
            <th className="py-2 pr-2">HSN</th>
            <th className="py-2 pr-2 text-right">Qty</th>
            <th className="py-2 pr-2 text-right">Rate</th>
            <th className="py-2 pr-2 text-right">GST</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i, idx) => (
            <tr key={i.id} className="border-b border-black/10 align-top">
              <td className="py-2 pr-2">{idx + 1}</td>
              <td className="py-2 pr-2">
                {i.productName}
                <span className="block text-xs text-black/60">
                  {i.variantName} · SKU {i.sku}
                </span>
              </td>
              <td className="py-2 pr-2">{i.hsnCode ?? "—"}</td>
              <td className="py-2 pr-2 text-right">{i.quantity}</td>
              <td className="py-2 pr-2 text-right">{formatPrice(i.unitPricePaise)}</td>
              <td className="py-2 pr-2 text-right">
                {Number(i.gstRate)}%
                <span className="block text-xs text-black/60">{formatPrice(i.taxPaise)}</span>
              </td>
              <td className="py-2 text-right">{formatPrice(i.lineTotalPaise)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="mt-6 ml-auto w-full max-w-xs space-y-1.5">
        <Row label="Subtotal" value={formatPrice(order.subtotalPaise)} />
        {order.discountPaise > 0 && (
          <Row
            label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`}
            value={`− ${formatPrice(order.discountPaise)}`}
          />
        )}
        {order.pricesIncludeTax ? (
          <Row
            label="Taxable value"
            value={formatPrice(goodsAfterDiscount - order.taxPaise)}
            muted
          />
        ) : null}
        <Row
          label={order.pricesIncludeTax ? "GST (included)" : "GST"}
          value={formatPrice(order.taxPaise)}
          muted={order.pricesIncludeTax}
        />
        <Row
          label="Delivery"
          value={order.shippingPaise ? formatPrice(order.shippingPaise) : "Free"}
        />
        {order.codFeePaise > 0 && <Row label="COD fee" value={formatPrice(order.codFeePaise)} />}
        <div className="flex justify-between border-t border-black/30 pt-2 text-base font-bold">
          <span>Total</span>
          <span>{formatPrice(order.totalPaise)}</span>
        </div>
      </section>

      <footer className="mt-10 border-t border-black/20 pt-4 text-xs text-black/60">
        {!isTaxInvoice && <p>This is an order invoice, not a GST tax invoice.</p>}
        <p>
          Thank you for choosing {settings.storeName} — {settings.tagline}.
        </p>
        <p>This is a computer-generated document and does not require a signature.</p>
      </footer>
    </main>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between ${muted ? "text-black/60" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
