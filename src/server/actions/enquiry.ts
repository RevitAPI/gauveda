"use server";

import { fromZodError, type ActionState } from "@/lib/action-state";
import { parseIdentifier } from "@/lib/identifier";
import { enquiryInput } from "@/lib/validations/storefront";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";

const MAX_ENQUIRIES_PER_HOUR = 5;

export async function submitEnquiryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = enquiryInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const { website: _honeypot, phone: rawPhone, productId, variantId, ...data } = parsed.data;
  const phone = parseIdentifier(rawPhone)?.value ?? rawPhone;

  const recent = await db.enquiry.count({
    where: { phone, createdAt: { gte: new Date(Date.now() - 60 * 60_000) } },
  });
  if (recent >= MAX_ENQUIRIES_PER_HOUR) {
    return {
      ok: false,
      error: "We have already received your enquiries. Our team will call you soon.",
    };
  }

  // Only link product/variant if they really exist and belong together.
  let product: { id: string } | null = null;
  let variant: { id: string } | null = null;
  if (productId) {
    product = await db.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (product && variantId) {
      variant = await db.productVariant.findFirst({
        where: { id: variantId, productId: product.id },
        select: { id: true },
      });
    }
  }

  const user = await getCurrentUser();

  await db.enquiry.create({
    data: {
      ...data,
      phone,
      userId: user?.id,
      productId: product?.id,
      variantId: variant?.id,
    },
  });

  return {
    ok: true,
    message: "Thank you! Our team will get in touch with you within 24 hours.",
  };
}
