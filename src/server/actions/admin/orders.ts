"use server";

import { revalidatePath } from "next/cache";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { orderUpdateInput } from "@/lib/validations/ordering";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { changeOrderStatus, CheckoutError } from "@/server/orders";

function refresh(orderId: string) {
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function updateOrderAction(
  orderId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = orderUpdateInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const { status, note, ...shipping } = parsed.data;

  if (status === "SHIPPED" && !shipping.trackingNumber) {
    return {
      ok: false,
      fieldErrors: { trackingNumber: ["Add the AWB / tracking number when shipping"] },
    };
  }

  try {
    await changeOrderStatus({
      orderId,
      to: status,
      actor: `admin:${admin.email ?? admin.id}`,
      note,
      shipping,
    });
  } catch (e) {
    if (e instanceof CheckoutError) return { ok: false, error: e.message };
    throw e;
  }
  refresh(orderId);
  return { ok: true, message: "Order updated." };
}

export async function markOrderPaidAction(orderId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { ok: false, error: "Order not found." };
  if (order.paymentStatus === "PAID") return { ok: true };

  await db.$transaction([
    db.order.update({ where: { id: orderId }, data: { paymentStatus: "PAID" } }),
    db.orderStatusHistory.create({
      data: {
        orderId,
        status: order.status,
        note: "Payment marked as received",
        actor: `admin:${admin.email ?? admin.id}`,
      },
    }),
  ]);
  refresh(orderId);
  return { ok: true, message: "Payment marked as received." };
}
