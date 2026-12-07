"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { customerCanCancel } from "@/lib/orders";
import { requireUser } from "@/server/auth/session";
import { getOrCreateCartId, MAX_QTY_PER_LINE } from "@/server/cart";
import { db } from "@/server/db";
import { changeOrderStatus, CheckoutError } from "@/server/orders";

export async function cancelMyOrderAction(orderNumber: string): Promise<ActionState> {
  const user = await requireUser("/account/orders");
  const order = await db.order.findFirst({ where: { orderNumber, userId: user.id } });
  if (!order) return { ok: false, error: "Order not found." };
  if (!customerCanCancel(order.status)) {
    return {
      ok: false,
      error: "This order has already been packed and can no longer be cancelled.",
    };
  }
  try {
    await changeOrderStatus({
      orderId: order.id,
      to: "CANCELLED",
      actor: "customer",
      note: "Cancelled by customer",
    });
  } catch (e) {
    if (e instanceof CheckoutError) return { ok: false, error: e.message };
    throw e;
  }
  revalidatePath(`/account/orders/${orderNumber}`);
  revalidatePath("/account/orders");
  return { ok: true, message: "Your order has been cancelled." };
}

/** Put the items of a past order back in the cart (current prices; unavailable items skipped). */
export async function reorderAction(orderNumber: string): Promise<void> {
  const user = await requireUser("/account/orders");
  const order = await db.order.findFirst({
    where: { orderNumber, userId: user.id },
    include: {
      items: {
        include: {
          variant: { include: { product: { select: { status: true } } } },
        },
      },
    },
  });
  if (!order) redirect("/account/orders");

  const cartId = await getOrCreateCartId();
  for (const item of order.items) {
    const v = item.variant;
    if (!v || !v.isActive || v.product.status !== "ACTIVE" || v.stock <= 0) continue;
    const existing = await db.cartItem.findUnique({
      where: { cartId_variantId: { cartId, variantId: v.id } },
    });
    const quantity = Math.min((existing?.quantity ?? 0) + item.quantity, v.stock, MAX_QTY_PER_LINE);
    await db.cartItem.upsert({
      where: { cartId_variantId: { cartId, variantId: v.id } },
      update: { quantity },
      create: { cartId, variantId: v.id, quantity },
    });
  }
  revalidatePath("/", "layout");
  redirect("/cart");
}
