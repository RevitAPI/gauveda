import Link from "next/link";
import {
  AlertTriangle,
  ExternalLink,
  MessageCircle,
  IndianRupee,
  MessageSquareText,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { Panel } from "@/components/admin/ui";
import { EnquiryStatusBadge } from "@/components/enquiry-status-badge";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";
import { getSmsCredits, type SmsCredits } from "@/server/auth/otp";
import { db } from "@/server/db";

const LOW_STOCK = 10;
/** Warn when fewer SMS credits remain (each customer login uses one) */
const LOW_SMS_CREDITS = 200;

export default async function DashboardPage() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [
    activeProducts,
    customers,
    newCustomers,
    newEnquiries,
    recentEnquiries,
    lowStock,
    toFulfil,
    revenue,
    recentOrders,
    smsCredits,
  ] = await Promise.all([
    db.product.count({ where: { status: "ACTIVE" } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.user.count({ where: { role: "CUSTOMER", createdAt: { gte: since } } }),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { product: { select: { name: true } } },
    }),
    db.productVariant.findMany({
      where: { isActive: true, stock: { lte: LOW_STOCK }, product: { status: "ACTIVE" } },
      include: { product: { select: { id: true, name: true } } },
      orderBy: { stock: "asc" },
      take: 8,
    }),
    db.order.count({ where: { status: { in: ["PLACED", "CONFIRMED", "PACKED"] } } }),
    db.order.aggregate({
      where: { status: { not: "CANCELLED" }, placedAt: { gte: since } },
      _sum: { totalPaise: true },
      _count: true,
    }),
    db.order.findMany({ orderBy: { placedAt: "desc" }, take: 6 }),
    getSmsCredits(),
  ]);

  const stats = [
    {
      label: "Orders to fulfil",
      value: toFulfil,
      sub: "Placed, confirmed or packed",
      icon: ShoppingCart,
      href: "/admin/orders?status=PLACED",
    },
    {
      label: "Sales (30 days)",
      value: formatPrice(revenue._sum.totalPaise ?? 0),
      sub: `${revenue._count} order${revenue._count === 1 ? "" : "s"}`,
      icon: IndianRupee,
      href: "/admin/orders",
    },
    { label: "Active products", value: activeProducts, icon: Package, href: "/admin/products" },
    {
      label: "Customers",
      value: customers,
      sub: `+${newCustomers} in 30 days`,
      icon: Users,
      href: "/admin/customers",
    },
    {
      label: "New enquiries",
      value: newEnquiries,
      icon: MessageSquareText,
      href: "/admin/enquiries?status=NEW",
    },
    {
      label: "Low-stock variants",
      value: lowStock.length,
      icon: AlertTriangle,
      href: "/admin/products",
    },
  ];

  return (
    <>
      <h1 className="mb-6 font-sans text-2xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, sub, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="border-earth-800/10 hover:border-earth-800/25 rounded-2xl border bg-white p-5 transition-colors"
          >
            <div className="flex items-center justify-between">
              <p className="text-earth-500 text-sm">{label}</p>
              <Icon className="text-earth-400 h-4 w-4" />
            </div>
            <p className="text-earth-900 mt-2 text-3xl font-bold">{value}</p>
            {sub && <p className="text-leaf-600 mt-1 text-xs">{sub}</p>}
          </Link>
        ))}
      </div>

      <SmsCreditsStrip credits={smsCredits} />

      <Panel title="Recent orders" className="mt-6">
        {recentOrders.length === 0 ? (
          <p className="text-earth-500 text-sm">No orders yet.</p>
        ) : (
          <ul className="divide-earth-800/5 -my-2 divide-y">
            {recentOrders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-earth-900 truncate text-sm font-medium">
                      <span className="font-mono">{o.orderNumber}</span> · {o.shipName} ·{" "}
                      {formatPrice(o.totalPaise)}
                    </p>
                    <p className="text-earth-500 text-xs">
                      {formatDateTime(o.placedAt)} · {o.paymentMethod}
                    </p>
                  </div>
                  <OrderStatusBadge status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Recent enquiries">
          {recentEnquiries.length === 0 ? (
            <p className="text-earth-500 text-sm">No enquiries yet.</p>
          ) : (
            <ul className="divide-earth-800/5 -my-2 divide-y">
              {recentEnquiries.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries/${e.id}`} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-earth-900 truncate text-sm font-medium">
                        {e.name} · {e.product?.name ?? e.type.toLowerCase()}
                      </p>
                      <p className="text-earth-500 text-xs">{formatDateTime(e.createdAt)}</p>
                    </div>
                    <EnquiryStatusBadge status={e.status} admin />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Low stock" description={`Variants with ${LOW_STOCK} or fewer units`}>
          {lowStock.length === 0 ? (
            <p className="text-earth-500 text-sm">All variants are well stocked.</p>
          ) : (
            <ul className="space-y-2.5">
              {lowStock.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-3 text-sm">
                  <Link
                    href={`/admin/products/${v.product.id}`}
                    className="text-earth-800 truncate hover:underline"
                  >
                    {v.product.name} — {v.name}
                  </Link>
                  <span
                    className={
                      v.stock === 0
                        ? "text-kumkum-600 font-semibold"
                        : "text-ghee-600 font-semibold"
                    }
                  >
                    {v.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function SmsCreditsStrip({ credits }: { credits: SmsCredits }) {
  if (credits.mode === "test") {
    return (
      <div className="border-earth-800/10 text-earth-600 mt-4 flex items-center gap-3 rounded-2xl border bg-white px-5 py-3 text-sm">
        <MessageCircle className="text-earth-400 h-4 w-4 shrink-0" />
        SMS login is in test mode (fixed OTP) — no SMS credits are used.
      </div>
    );
  }

  const low = credits.credits !== null && credits.credits < LOW_SMS_CREDITS;
  return (
    <div
      className={cn(
        "mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border px-5 py-3 text-sm",
        credits.credits === null
          ? "border-earth-800/10 bg-white"
          : low
            ? "border-kumkum-500/30 bg-kumkum-500/5"
            : "border-leaf-100 bg-leaf-50",
      )}
    >
      <MessageCircle
        className={cn("h-5 w-5 shrink-0", low ? "text-kumkum-600" : "text-leaf-600")}
      />
      <span className="text-earth-600">SMS credits (2Factor)</span>
      {credits.credits === null ? (
        <span className="text-earth-500">Balance unavailable right now</span>
      ) : (
        <span className={cn("text-xl font-bold", low ? "text-kumkum-600" : "text-earth-900")}>
          {credits.credits.toLocaleString("en-IN")}
        </span>
      )}
      {low && <span className="text-kumkum-600 font-medium">Running low — recharge soon</span>}
      {credits.checkedAt && (
        <span className="text-earth-400 text-xs">checked {formatDateTime(credits.checkedAt)}</span>
      )}
      <a
        href="https://2factor.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-leaf-700 ml-auto inline-flex items-center gap-1 text-xs font-medium hover:underline"
      >
        Recharge on 2Factor <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}
