"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getOrCreateCartId, MAX_QTY_PER_LINE } from "@/server/cart";
import { db } from "@/server/db";
import { getSettings } from "@/server/queries/settings";

export type CartActionResult = { ok: true; count: number } | { ok: false; error: string };

const lineInput = z.object({
  variantId: z.string().min(1).max(40),
  quantity: z.number().int().min(0).max(MAX_QTY_PER_LINE),
});

async function cartCount(cartId: string) {
  const agg = await db.cartItem.aggregate({ where: { cartId }, _sum: { quantity: true } });
  return agg._sum.quantity ?? 0;
}

async function purchasableVariant(variantId: string) {
  return db.productVariant.findFirst({
    where: {
      id: variantId,
      isActive: true,
      product: { status: "ACTIVE", category: { isActive: true } },
    },
    select: { id: true, stock: true },
  });
}

function refresh() {
  revalidatePath("/", "layout");
}

/** Add `quantity` of a variant to the cart (adds to any quantity already there). */
export async function addToCartAction(variantId: string, quantity = 1): Promise<CartActionResult> {
  const parsed = lineInput.safeParse({ variantId, quantity });
  if (!parsed.success || parsed.data.quantity < 1) return { ok: false, error: "Invalid quantity." };

  const settings = await getSettings();
  if (!settings.orderingEnabled) return { ok: false, error: "Online ordering is not open yet." };

  const variant = await purchasableVariant(variantId);
  if (!variant) return { ok: false, error: "This product is no longer available." };
  if (variant.stock <= 0) return { ok: false, error: "This item is out of stock." };

  const cartId = await getOrCreateCartId();
  const existing = await db.cartItem.findUnique({
    where: { cartId_variantId: { cartId, variantId } },
  });
  const wanted = (existing?.quantity ?? 0) + parsed.data.quantity;
  const quantityToSet = Math.min(wanted, variant.stock, MAX_QTY_PER_LINE);

  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId } },
    update: { quantity: quantityToSet },
    create: { cartId, variantId, quantity: quantityToSet },
  });
  refresh();

  if (quantityToSet < wanted) {
    return { ok: false, error: `Only ${quantityToSet} available — your cart has been updated.` };
  }
  return { ok: true, count: await cartCount(cartId) };
}

/** Set an exact quantity (0 removes the line). */
export async function updateCartItemAction(
  variantId: string,
  quantity: number,
): Promise<CartActionResult> {
  const parsed = lineInput.safeParse({ variantId, quantity });
  if (!parsed.success) return { ok: false, error: "Invalid quantity." };

  const cartId = await getOrCreateCartId();
  if (parsed.data.quantity === 0) {
    await db.cartItem.deleteMany({ where: { cartId, variantId } });
  } else {
    const variant = await purchasableVariant(variantId);
    const max = Math.min(variant?.stock ?? 0, MAX_QTY_PER_LINE);
    await db.cartItem.updateMany({
      where: { cartId, variantId },
      data: { quantity: Math.max(1, Math.min(parsed.data.quantity, max || parsed.data.quantity)) },
    });
  }
  refresh();
  return { ok: true, count: await cartCount(cartId) };
}

export async function removeCartItemAction(variantId: string): Promise<CartActionResult> {
  return updateCartItemAction(variantId, 0);
}
