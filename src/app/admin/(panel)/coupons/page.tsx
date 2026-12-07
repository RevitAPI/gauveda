import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatPrice } from "@/lib/utils";
import { deleteCouponAction } from "@/server/actions/admin/coupons";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Coupons" };

export default async function CouponsPage() {
  const [coupons, usage] = await Promise.all([
    db.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    db.order.groupBy({
      by: ["couponCode"],
      where: { couponCode: { not: null }, status: { not: "CANCELLED" } },
      _count: true,
    }),
  ]);
  const usedBy = new Map(usage.map((u) => [u.couponCode, u._count]));
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Coupons"
        description="Discount codes customers can apply at checkout."
        action={{ label: "Add coupon", href: "/admin/coupons/new" }}
      />
      {coupons.length === 0 ? (
        <EmptyState
          message="No coupons yet."
          action={{ label: "Add coupon", href: "/admin/coupons/new" }}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Code</Th>
              <Th>Discount</Th>
              <Th>Min. order</Th>
              <Th>Validity</Th>
              <Th>Used</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => {
              const expired = c.endsAt !== null && c.endsAt < now;
              return (
                <tr key={c.id}>
                  <Td>
                    <Link
                      href={`/admin/coupons/${c.id}`}
                      className="font-mono font-semibold hover:underline"
                    >
                      {c.code}
                    </Link>
                    {c.description && (
                      <span className="text-earth-500 block text-xs">{c.description}</span>
                    )}
                  </Td>
                  <Td>
                    {c.type === "PERCENT" ? `${c.value}%` : formatPrice(c.value)}
                    {c.maxDiscountPaise !== null && (
                      <span className="text-earth-500 block text-xs">
                        up to {formatPrice(c.maxDiscountPaise)}
                      </span>
                    )}
                  </Td>
                  <Td>{c.minOrderPaise ? formatPrice(c.minOrderPaise) : "—"}</Td>
                  <Td className="text-earth-600 text-xs">
                    {c.startsAt ? formatDate(c.startsAt) : "Now"} →{" "}
                    {c.endsAt ? formatDate(c.endsAt) : "No expiry"}
                  </Td>
                  <Td>
                    {usedBy.get(c.code) ?? 0}
                    {c.usageLimit !== null && ` / ${c.usageLimit}`}
                  </Td>
                  <Td>
                    {!c.isActive ? (
                      <Badge>inactive</Badge>
                    ) : expired ? (
                      <Badge tone="red">expired</Badge>
                    ) : (
                      <Badge tone="green">active</Badge>
                    )}
                  </Td>
                  <Td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/coupons/${c.id}`}
                        className="text-earth-700 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      >
                        Edit
                      </Link>
                      <ConfirmActionButton action={deleteCouponAction.bind(null, c.id)} />
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
