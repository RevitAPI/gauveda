import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { secureCookies } from "@/lib/env";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";

/**
 * Carts: a logged-in customer has one cart (Cart.userId); an anonymous visitor's cart id lives
 * in an httpOnly cookie. On login the guest cart is merged into the user's cart.
 */

export const CART_COOKIE = "gv_cart";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
export const MAX_QTY_PER_LINE = 20;

const itemInclude = {
  variant: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          gstRate: true,
          hsnCode: true,
          images: { orderBy: { sortOrder: "asc" as const }, take: 1, select: { url: true } },
          category: { select: { isActive: true } },
        },
      },
    },
  },
} as const;

/** Find the current visitor's cart id without creating one. */
async function findCartId(): Promise<string | null> {
  const user = await getCurrentUser();
  if (user) {
    const cart = await db.cart.findUnique({ where: { userId: user.id }, select: { id: true } });
    return cart?.id ?? null;
  }
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id) return null;
  const cart = await db.cart.findFirst({ where: { id, userId: null }, select: { id: true } });
  return cart?.id ?? null;
}

/** Find or create the cart. Only call from Server Actions / Route Handlers (may set a cookie). */
export async function getOrCreateCartId(): Promise<string> {
  const user = await getCurrentUser();
  if (user) {
    const cart = await db.cart.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
      select: { id: true },
    });
    return cart.id;
  }
  const existing = await findCartId();
  if (existing) return existing;
  const cart = await db.cart.create({ data: {}, select: { id: true } });
  (await cookies()).set(CART_COOKIE, cart.id, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: "lax",
    path: "/",
    maxAge: CART_COOKIE_MAX_AGE,
  });
  return cart.id;
}

export type CartLine = {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantName: string;
  sku: string;
  imageUrl: string | null;
  unitPricePaise: number;
  mrpPaise: number | null;
  gstRate: number | null;
  quantity: number;
  stock: number;
  /** Product is no longer purchasable (archived, hidden variant, out of stock) */
  unavailable: boolean;
  /** Requested quantity exceeds stock */
  overStock: boolean;
};

/** The current visitor's cart lines (memoised per request). */
export const getCartLines = cache(async (): Promise<CartLine[]> => {
  const cartId = await findCartId();
  if (!cartId) return [];
  const items = await db.cartItem.findMany({
    where: { cartId },
    include: itemInclude,
    orderBy: { createdAt: "asc" },
  });
  return items.map(({ variant, quantity }) => {
    const p = variant.product;
    const unavailable =
      p.status !== "ACTIVE" || !p.category.isActive || !variant.isActive || variant.stock <= 0;
    return {
      variantId: variant.id,
      productId: p.id,
      productName: p.name,
      productSlug: p.slug,
      variantName: variant.name,
      sku: variant.sku,
      imageUrl: p.images[0]?.url ?? null,
      unitPricePaise: variant.pricePaise,
      mrpPaise: variant.mrpPaise,
      gstRate: p.gstRate === null ? null : Number(p.gstRate),
      quantity,
      stock: variant.stock,
      unavailable,
      overStock: !unavailable && quantity > variant.stock,
    };
  });
});

export const getCartCount = cache(async (): Promise<number> => {
  const cartId = await findCartId();
  if (!cartId) return 0;
  const agg = await db.cartItem.aggregate({ where: { cartId }, _sum: { quantity: true } });
  return agg._sum.quantity ?? 0;
});

/**
 * Move the anonymous cart (cookie) into the user's cart after login, summing quantities.
 * Must run inside a Server Action, after the session cookie is set.
 */
export async function mergeGuestCartInto(userId: string) {
  const store = await cookies();
  const guestId = store.get(CART_COOKIE)?.value;
  if (!guestId) return;
  store.delete(CART_COOKIE);

  const guest = await db.cart.findFirst({
    where: { id: guestId, userId: null },
    include: { items: true },
  });
  if (!guest) return;
  if (guest.items.length === 0) {
    await db.cart.delete({ where: { id: guest.id } });
    return;
  }

  const userCart = await db.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
  for (const item of guest.items) {
    const existing = await db.cartItem.findUnique({
      where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
    });
    await db.cartItem.upsert({
      where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
      update: { quantity: Math.min((existing?.quantity ?? 0) + item.quantity, MAX_QTY_PER_LINE) },
      create: { cartId: userCart.id, variantId: item.variantId, quantity: item.quantity },
    });
  }
  await db.cart.delete({ where: { id: guest.id } });
}
