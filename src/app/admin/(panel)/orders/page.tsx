import type { Metadata } from "next";
import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order-status-badge";
import { formatPhone } from "@/lib/identifier";
import { ORDER_STATUS_LABEL } from "@/lib/orders";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Orders" };

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];
const PAGE_SIZE = 25;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as OrderStatus)
    ? (sp.status as OrderStatus)
    : undefined;
  const q = sp.q?.trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: "insensitive" } },
            { shipName: { contains: q, mode: "insensitive" } },
            { shipPhone: { contains: q.replace(/\D/g, "") || q } },
            { trackingNumber: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [orders, total, counts] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { items: true } } },
    }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countBy = new Map(counts.map((c) => [c.status, c._count]));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ status, q, ...patch })) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };
  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-3 py-1.5 text-xs font-medium",
      active
        ? "border-earth-800 bg-earth-800 text-cream-50"
        : "border-earth-800/15 text-earth-700 bg-white",
    );

  return (
    <>
      <PageHeader title="Orders" description="Confirm, pack, ship and track customer orders." />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href={href({ status: undefined, page: undefined })} className={chip(!status)}>
          All
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={href({ status: s, page: undefined })} className={chip(status === s)}>
            {ORDER_STATUS_LABEL[s]} {countBy.get(s) ? `(${countBy.get(s)})` : ""}
          </Link>
        ))}
        <form className="ml-auto">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Order no., name, phone, AWB…"
            className="border-earth-800/15 h-9 w-64 rounded-full border bg-white px-4 text-sm"
          />
        </form>
      </div>

      {orders.length === 0 ? (
        <EmptyState message={q || status ? "No orders match these filters." : "No orders yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th>Placed</Th>
                <Th>Customer</Th>
                <Th>Items</Th>
                <Th>Total</Th>
                <Th>Payment</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream-50">
                  <Td>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="text-earth-900 font-mono text-xs font-semibold hover:underline"
                    >
                      {o.orderNumber}
                    </Link>
                  </Td>
                  <Td className="text-earth-500 whitespace-nowrap">{formatDateTime(o.placedAt)}</Td>
                  <Td>
                    <span className="text-earth-900 font-medium">{o.shipName}</span>
                    <span className="text-earth-500 block text-xs">
                      {formatPhone(o.shipPhone)} · {o.shipCity}
                    </span>
                  </Td>
                  <Td>{o._count.items}</Td>
                  <Td className="font-medium">{formatPrice(o.totalPaise)}</Td>
                  <Td>
                    <span className="text-earth-600 block text-xs">{o.paymentMethod}</span>
                    <PaymentStatusBadge status={o.paymentStatus} />
                  </Td>
                  <Td>
                    <OrderStatusBadge status={o.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          {pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-earth-500">
                Page {page} of {pages} · {total} orders
              </span>
              <span className="flex gap-2">
                {page > 1 && (
                  <Link href={href({ page: String(page - 1) })} className={chip(false)}>
                    Previous
                  </Link>
                )}
                {page < pages && (
                  <Link href={href({ page: String(page + 1) })} className={chip(false)}>
                    Next
                  </Link>
                )}
              </span>
            </div>
          )}
        </>
      )}
    </>
  );
}
