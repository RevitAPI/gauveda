"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { rupeesToPaise } from "@/lib/utils";
import { couponInput } from "@/lib/validations/ordering";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { handlePrismaError } from "./utils";

export async function saveCouponAction(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = couponInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const c = parsed.data;

  const data = {
    code: c.code,
    description: c.description ?? null,
    type: c.type,
    value: c.type === "PERCENT" ? Math.round(c.value) : rupeesToPaise(c.value),
    minOrderPaise: c.minOrder,
    maxDiscountPaise: c.type === "PERCENT" ? (c.maxDiscount ?? null) : null,
    startsAt: c.startsAt ?? null,
    endsAt: c.endsAt ?? null,
    usageLimit: c.usageLimit ?? null,
    perUserLimit: c.perUserLimit ?? null,
    firstOrderOnly: c.firstOrderOnly,
    isActive: c.isActive,
  };

  try {
    if (id) await db.coupon.update({ where: { id }, data });
    else await db.coupon.create({ data });
  } catch (e) {
    return handlePrismaError(e, "code");
  }
  revalidatePath("/admin/coupons");
  redirect("/admin/coupons");
}

export async function deleteCouponAction(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.coupon.delete({ where: { id } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Coupon deleted." };
}
