import "server-only";
import type { PaymentMethod } from "@prisma/client";
import { formatPrice } from "@/lib/utils";
import type { Settings } from "@/server/queries/settings";

/**
 * Payment options offered at checkout.
 *
 * Phase 2A ships Cash on Delivery only. To add a gateway (Razorpay or PhonePe):
 *  1. implement `createPaymentSession(order)` / webhook verification in src/server/payments/<provider>.ts
 *  2. mark ONLINE as available below when the provider's env keys are configured
 *  3. in placeOrderAction, for ONLINE orders keep paymentStatus=PENDING, create the session and
 *     redirect to the provider; the webhook marks the order PAID.
 */

export type PaymentOption = {
  method: PaymentMethod;
  label: string;
  description: string;
  available: boolean;
  /** Why the option is unavailable */
  reason?: string;
};

export function paymentOptions(settings: Settings, orderTotalPaise: number): PaymentOption[] {
  let codReason: string | undefined;
  if (!settings.codEnabled) codReason = "Cash on Delivery is currently unavailable.";
  else if (settings.codMaxOrderPaise !== null && orderTotalPaise > settings.codMaxOrderPaise) {
    codReason = `Cash on Delivery is available for orders up to ${formatPrice(settings.codMaxOrderPaise)}.`;
  }

  return [
    {
      method: "COD",
      label: "Cash on Delivery",
      description:
        settings.codFeePaise > 0
          ? `Pay when your order arrives (+${formatPrice(settings.codFeePaise)} COD fee)`
          : "Pay in cash or UPI when your order arrives",
      available: !codReason,
      reason: codReason,
    },
    {
      method: "ONLINE",
      label: "Pay online — UPI, cards, netbanking",
      description: "Coming soon",
      available: false,
      reason: "Online payment is coming soon.",
    },
  ];
}
