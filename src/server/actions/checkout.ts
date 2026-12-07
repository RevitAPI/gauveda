"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { checkoutInput, couponCode as couponCodeSchema } from "@/lib/validations/ordering";
import { requireUser } from "@/server/auth/session";
import { CheckoutError, placeOrder, quoteCheckout } from "@/server/orders";
import { paymentOptions } from "@/server/payments";
import { getSettings } from "@/server/queries/settings";

export type QuoteResult = {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  taxPaise: number;
  totalPaise: number;
  coupon: { code: string; description: string | null } | null;
  couponError: string | null;
  codAvailable: boolean;
  codReason: string | null;
};

/** Re-price the cart for the checkout summary (coupon / payment method changes). */
export async function quoteCheckoutAction(
  couponCode: string,
  paymentMethod: "COD" | "ONLINE",
): Promise<QuoteResult> {
  const user = await requireUser("/checkout");
  const code = couponCode.trim() ? couponCodeSchema.safeParse(couponCode) : null;

  const quote = await quoteCheckout({
    userId: user.id,
    couponCode: code?.success ? code.data : undefined,
    paymentMethod,
  });
  const settings = await getSettings();
  const cod = paymentOptions(settings, quote.totals.totalPaise).find((o) => o.method === "COD")!;
  const { lines: _lines, freeShippingGapPaise: _gap, ...totals } = quote.totals;

  return {
    ...totals,
    coupon: quote.coupon,
    couponError: code && !code.success ? "This coupon code is not valid." : quote.couponError,
    codAvailable: cod.available,
    codReason: cod.reason ?? null,
  };
}

export async function placeOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser("/checkout");
  const parsed = checkoutInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  let orderNumber: string;
  try {
    ({ orderNumber } = await placeOrder({ userId: user.id, ...parsed.data }));
  } catch (e) {
    if (e instanceof CheckoutError) return { ok: false, error: e.message };
    throw e;
  }

  revalidatePath("/", "layout");
  redirect(`/account/orders/${orderNumber}?placed=1`);
}
