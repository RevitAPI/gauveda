import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CouponForm } from "@/components/admin/coupon-form";
import { PageHeader } from "@/components/admin/ui";
import { paiseToRupees } from "@/lib/utils";
import { saveCouponAction } from "@/server/actions/admin/coupons";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Edit coupon" };

/** Format a Date for <input type="datetime-local"> in India time. */
function toLocalInput(d: Date | null): string {
  if (!d) return "";
  const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 16);
}

export default async function EditCouponPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await db.coupon.findUnique({ where: { id } });
  if (!c) notFound();

  return (
    <>
      <PageHeader title={c.code} backHref="/admin/coupons" />
      <CouponForm
        action={saveCouponAction.bind(null, c.id)}
        initial={{
          code: c.code,
          description: c.description ?? "",
          type: c.type,
          value: String(c.type === "PERCENT" ? c.value : paiseToRupees(c.value)),
          minOrder: String(paiseToRupees(c.minOrderPaise)),
          maxDiscount: c.maxDiscountPaise === null ? "" : String(paiseToRupees(c.maxDiscountPaise)),
          startsAt: toLocalInput(c.startsAt),
          endsAt: toLocalInput(c.endsAt),
          usageLimit: c.usageLimit === null ? "" : String(c.usageLimit),
          perUserLimit: c.perUserLimit === null ? "" : String(c.perUserLimit),
          firstOrderOnly: c.firstOrderOnly,
          isActive: c.isActive,
        }}
      />
    </>
  );
}
