import "server-only";
import { Prisma, type OrderStatus, type PaymentMethod } from "@prisma/client";
import { canTransition, generateOrderNumber } from "@/lib/orders";
import { computeTotals, type OrderTotals, type PricingCoupon } from "@/lib/pricing";
import { getCartLines, type CartLine } from "@/server/cart";
import { checkCoupon } from "@/server/coupons";
import { db } from "@/server/db";
import { notify } from "@/server/notifications";
import { getSettings, type Settings } from "@/server/queries/settings";

/** Sequential queries against a remote database need more than Prisma's 5 s default. */
const TX_OPTIONS = { timeout: 20_000, maxWait: 10_000 } as const;

export class CheckoutError extends Error {}

function pricingSettings(s: Settings) {
  return {
    pricesIncludeTax: s.pricesIncludeTax,
    freeShippingMode: s.freeShippingMode,
    freeShippingThresholdPaise: s.freeShippingThresholdPaise,
    shippingFeePaise: s.shippingFeePaise,
    codFeePaise: s.codFeePaise,
  };
}

function toPricingCoupon(c: {
  type: "PERCENT" | "FLAT";
  value: number;
  maxDiscountPaise: number | null;
}): PricingCoupon {
  return { type: c.type, value: c.value, maxDiscountPaise: c.maxDiscountPaise };
}

export type CheckoutQuote = {
  lines: CartLine[];
  totals: OrderTotals;
  coupon: { code: string; description: string | null } | null;
  couponError: string | null;
  /** Problems that block placing the order */
  issues: string[];
};

/** Price the current cart for checkout (read-only). */
export async function quoteCheckout({
  userId,
  couponCode,
  paymentMethod,
}: {
  userId: string;
  couponCode?: string;
  paymentMethod: PaymentMethod;
}): Promise<CheckoutQuote> {
  const [lines, settings] = await Promise.all([getCartLines(), getSettings()]);
  const issues: string[] = [];
  if (!settings.orderingEnabled) issues.push("Online ordering is not open yet.");
  if (lines.length === 0) issues.push("Your cart is empty.");
  for (const l of lines) {
    if (l.unavailable) issues.push(`${l.productName} (${l.variantName}) is no longer available.`);
    else if (l.overStock)
      issues.push(`Only ${l.stock} of ${l.productName} (${l.variantName}) left.`);
  }

  const pricingLines = lines.map((l) => ({
    unitPricePaise: l.unitPricePaise,
    quantity: l.quantity,
    gstRate: l.gstRate ?? settings.defaultGstRate,
  }));
  const subtotal = pricingLines.reduce((s, l) => s + l.unitPricePaise * l.quantity, 0);

  let coupon: CheckoutQuote["coupon"] = null;
  let couponError: string | null = null;
  let pricingCoupon: PricingCoupon | null = null;
  if (couponCode) {
    const check = await checkCoupon(couponCode, userId, subtotal);
    if (check.ok) {
      coupon = { code: check.coupon.code, description: check.coupon.description };
      pricingCoupon = toPricingCoupon(check.coupon);
    } else {
      couponError = check.error;
    }
  }

  const totals = computeTotals({
    lines: pricingLines,
    settings: pricingSettings(settings),
    coupon: pricingCoupon,
    cod: paymentMethod === "COD",
  });
  return { lines, totals, coupon, couponError, issues };
}

/**
 * Place an order from the user's cart. Everything — price re-check, stock reservation, coupon
 * re-validation, order creation and emptying the cart — happens in one transaction.
 */
export async function placeOrder({
  userId,
  addressId,
  paymentMethod,
  couponCode,
  customerNote,
}: {
  userId: string;
  addressId: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  customerNote?: string;
}): Promise<{ orderNumber: string }> {
  const settings = await getSettings();
  if (!settings.orderingEnabled) throw new CheckoutError("Online ordering is not open yet.");

  const address = await db.address.findFirst({ where: { id: addressId, userId } });
  if (!address) throw new CheckoutError("Select a delivery address.");

  for (let attempt = 0; attempt < 3; attempt++) {
    const orderNumber = generateOrderNumber();
    try {
      await db.$transaction(async (tx) => {
        const cart = await tx.cart.findUnique({
          where: { userId },
          include: {
            items: {
              include: {
                variant: {
                  include: {
                    product: {
                      include: {
                        images: { orderBy: { sortOrder: "asc" }, take: 1 },
                        category: { select: { isActive: true } },
                      },
                    },
                  },
                },
              },
              orderBy: { createdAt: "asc" },
            },
          },
        });
        if (!cart || cart.items.length === 0) throw new CheckoutError("Your cart is empty.");

        for (const { variant: v } of cart.items) {
          if (v.product.status !== "ACTIVE" || !v.product.category.isActive || !v.isActive) {
            throw new CheckoutError(`${v.product.name} (${v.name}) is no longer available.`);
          }
        }

        const lines = cart.items.map(({ variant: v, quantity }) => ({
          unitPricePaise: v.pricePaise,
          quantity,
          gstRate: v.product.gstRate === null ? settings.defaultGstRate : Number(v.product.gstRate),
        }));
        const subtotal = lines.reduce((s, l) => s + l.unitPricePaise * l.quantity, 0);

        let coupon: PricingCoupon | null = null;
        let appliedCode: string | null = null;
        if (couponCode) {
          const check = await checkCoupon(couponCode, userId, subtotal, tx);
          if (!check.ok) throw new CheckoutError(check.error);
          coupon = toPricingCoupon(check.coupon);
          appliedCode = check.coupon.code;
        }

        const totals = computeTotals({
          lines,
          settings: pricingSettings(settings),
          coupon,
          cod: paymentMethod === "COD",
        });

        if (paymentMethod === "COD") {
          if (!settings.codEnabled) throw new CheckoutError("Cash on Delivery is unavailable.");
          if (settings.codMaxOrderPaise !== null && totals.totalPaise > settings.codMaxOrderPaise) {
            throw new CheckoutError("This order is above the Cash on Delivery limit.");
          }
        } else {
          throw new CheckoutError("Online payment is coming soon. Please choose Cash on Delivery.");
        }

        // Reserve stock atomically: only succeeds if enough units remain.
        for (const { variant: v, quantity } of cart.items) {
          const res = await tx.productVariant.updateMany({
            where: { id: v.id, stock: { gte: quantity } },
            data: { stock: { decrement: quantity } },
          });
          if (res.count === 0) {
            throw new CheckoutError(`Sorry, ${v.product.name} (${v.name}) just went out of stock.`);
          }
        }

        await tx.order.create({
          data: {
            orderNumber,
            userId,
            paymentMethod,
            subtotalPaise: totals.subtotalPaise,
            discountPaise: totals.discountPaise,
            shippingPaise: totals.shippingPaise,
            codFeePaise: totals.codFeePaise,
            taxPaise: totals.taxPaise,
            totalPaise: totals.totalPaise,
            pricesIncludeTax: settings.pricesIncludeTax,
            couponCode: appliedCode,
            customerNote: customerNote ?? null,
            shipName: address.fullName,
            shipPhone: address.phone,
            shipLine1: address.line1,
            shipLine2: address.line2,
            shipLandmark: address.landmark,
            shipCity: address.city,
            shipState: address.state,
            shipPincode: address.pincode,
            items: {
              create: cart.items.map(({ variant: v, quantity }, i) => ({
                productId: v.product.id,
                variantId: v.id,
                productName: v.product.name,
                variantName: v.name,
                sku: v.sku,
                imageUrl: v.product.images[0]?.url ?? null,
                hsnCode: v.product.hsnCode,
                gstRate: lines[i]!.gstRate,
                unitPricePaise: v.pricePaise,
                mrpPaise: v.mrpPaise,
                quantity,
                lineTotalPaise: totals.lines[i]!.lineTotalPaise,
                taxPaise: totals.lines[i]!.taxPaise,
              })),
            },
            history: { create: { status: "PLACED", actor: "customer" } },
          },
        });

        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      }, TX_OPTIONS);

      notify({ type: "ORDER_PLACED", orderNumber, userId });
      return { orderNumber };
    } catch (e) {
      // Retry only on the (very unlikely) order-number collision
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002" &&
        String(e.meta?.target).includes("orderNumber")
      ) {
        continue;
      }
      throw e;
    }
  }
  throw new CheckoutError("Could not place the order. Please try again.");
}

type Tx = Prisma.TransactionClient;

async function restock(tx: Tx, orderId: string) {
  const items = await tx.orderItem.findMany({ where: { orderId, variantId: { not: null } } });
  for (const item of items) {
    await tx.productVariant.update({
      where: { id: item.variantId! },
      data: { stock: { increment: item.quantity } },
    });
  }
}

/** Change an order's status (validated), restocking on cancellation. */
export async function changeOrderStatus({
  orderId,
  to,
  actor,
  note,
  shipping,
}: {
  orderId: string;
  to: OrderStatus;
  actor: string;
  note?: string;
  shipping?: { courierName?: string; trackingNumber?: string; trackingUrl?: string };
}) {
  const result = await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new CheckoutError("Order not found.");

    const shippingData = shipping
      ? {
          courierName: shipping.courierName ?? null,
          trackingNumber: shipping.trackingNumber ?? null,
          trackingUrl: shipping.trackingUrl ?? null,
        }
      : {};

    // Same status: just update shipping details / add a note.
    if (order.status === to) {
      await tx.order.update({ where: { id: orderId }, data: shippingData });
      if (note) await tx.orderStatusHistory.create({ data: { orderId, status: to, note, actor } });
      return { order, changed: false };
    }

    if (!canTransition(order.status, to)) {
      throw new CheckoutError(
        `An order that is ${order.status.toLowerCase()} cannot be moved to ${to.toLowerCase()}.`,
      );
    }

    const now = new Date();
    const data: Prisma.OrderUpdateInput = { status: to, ...shippingData };
    if (to === "SHIPPED") data.shippedAt = now;
    if (to === "DELIVERED") {
      data.deliveredAt = now;
      if (!order.shippedAt) data.shippedAt = now;
      if (order.paymentMethod === "COD") data.paymentStatus = "PAID";
    }
    if (to === "CANCELLED") {
      data.cancelledAt = now;
      data.cancelReason = note ?? null;
      await restock(tx, orderId);
    }

    // Guard against a concurrent change between read and write.
    const updated = await tx.order.updateMany({
      where: { id: orderId, status: order.status },
      data: data as Prisma.OrderUpdateManyMutationInput,
    });
    if (updated.count === 0)
      throw new CheckoutError("The order was updated by someone else. Reload and try again.");

    await tx.orderStatusHistory.create({
      data: { orderId, status: to, note: note ?? null, actor },
    });
    return { order, changed: true };
  }, TX_OPTIONS);

  if (result.changed) {
    notify(
      to === "CANCELLED"
        ? {
            type: "ORDER_CANCELLED",
            orderNumber: result.order.orderNumber,
            userId: result.order.userId,
            by: actor === "customer" ? "customer" : "admin",
          }
        : {
            type: "ORDER_STATUS_CHANGED",
            orderNumber: result.order.orderNumber,
            userId: result.order.userId,
            status: to,
          },
    );
  }
}
