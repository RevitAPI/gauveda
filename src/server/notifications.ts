import "server-only";

/**
 * Customer notifications for order events.
 *
 * No email/SMS/WhatsApp provider is connected yet (Phase 2B), so events are only logged.
 * Swap the body of `deliver` for Resend / MSG91 / WhatsApp Business calls later — callers
 * don't change.
 */

export type OrderEvent =
  | { type: "ORDER_PLACED"; orderNumber: string; userId: string }
  | { type: "ORDER_STATUS_CHANGED"; orderNumber: string; userId: string; status: string }
  | { type: "ORDER_CANCELLED"; orderNumber: string; userId: string; by: "customer" | "admin" };

async function deliver(event: OrderEvent) {
  if (process.env.NODE_ENV !== "test") {
    console.warn(`[notify] ${event.type} ${event.orderNumber}`);
  }
}

/** Fire-and-forget: a notification failure must never fail the order operation. */
export function notify(event: OrderEvent) {
  deliver(event).catch((e) => console.error("[notify] failed", e));
}
