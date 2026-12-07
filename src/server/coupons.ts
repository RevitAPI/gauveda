import "server-only";
import type { Coupon, Prisma } from "@prisma/client";
import { formatPrice } from "@/lib/utils";
import { db } from "@/server/db";

type Db = Prisma.TransactionClient | typeof db;

export type CouponCheck = { ok: true; coupon: Coupon } | { ok: false; error: string };

/** Orders that count towards coupon usage (cancelled orders free their use). */
const countedOrder = { status: { not: "CANCELLED" as const } };

/** Validate a coupon for this customer and cart value. */
export async function checkCoupon(
  code: string,
  userId: string,
  subtotalPaise: number,
  client: Db = db,
): Promise<CouponCheck> {
  const coupon = await client.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  const now = new Date();

  if (!coupon || !coupon.isActive) return { ok: false, error: "This coupon code is not valid." };
  if (coupon.startsAt && coupon.startsAt > now)
    return { ok: false, error: "This coupon is not active yet." };
  if (coupon.endsAt && coupon.endsAt < now) return { ok: false, error: "This coupon has expired." };
  if (subtotalPaise < coupon.minOrderPaise) {
    return {
      ok: false,
      error: `Add items worth ${formatPrice(coupon.minOrderPaise - subtotalPaise)} more to use this coupon.`,
    };
  }

  if (coupon.usageLimit !== null) {
    const used = await client.order.count({ where: { couponCode: coupon.code, ...countedOrder } });
    if (used >= coupon.usageLimit)
      return { ok: false, error: "This coupon has been fully redeemed." };
  }
  if (coupon.perUserLimit !== null) {
    const usedByUser = await client.order.count({
      where: { couponCode: coupon.code, userId, ...countedOrder },
    });
    if (usedByUser >= coupon.perUserLimit) {
      return { ok: false, error: "You have already used this coupon." };
    }
  }
  if (coupon.firstOrderOnly) {
    const previous = await client.order.count({ where: { userId, ...countedOrder } });
    if (previous > 0) return { ok: false, error: "This coupon is only for your first order." };
  }

  return { ok: true, coupon };
}
