import type { Metadata } from "next";
import { CouponForm } from "@/components/admin/coupon-form";
import { PageHeader } from "@/components/admin/ui";
import { saveCouponAction } from "@/server/actions/admin/coupons";

export const metadata: Metadata = { title: "New coupon" };

export default function NewCouponPage() {
  return (
    <>
      <PageHeader title="New coupon" backHref="/admin/coupons" />
      <CouponForm action={saveCouponAction.bind(null, null)} />
    </>
  );
}
