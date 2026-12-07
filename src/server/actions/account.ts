"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { parseIdentifier } from "@/lib/identifier";
import { profileInput } from "@/lib/validations/storefront";
import { getCurrentUser, requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = profileInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  let phone: string | null = user.phone;
  if (parsed.data.phone) {
    const id = parseIdentifier(parsed.data.phone);
    if (!id || id.kind !== "phone") {
      return { ok: false, fieldErrors: { phone: ["Enter a valid 10-digit mobile number"] } };
    }
    phone = id.value;
  }

  // The identifier used to log in cannot be removed (it would lock the user out).
  const email = parsed.data.email ?? null;
  if (!email && !phone) {
    return { ok: false, error: "Keep at least a mobile number or an email on your account." };
  }

  try {
    await db.user.update({
      where: { id: user.id },
      data: { name: parsed.data.name, email, phone },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return {
        ok: false,
        error: "That email or mobile number is already linked to another account.",
      };
    }
    throw e;
  }

  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export type WishlistResult = { ok: true; wishlisted: boolean } | { ok: false; reason: "login" };

export async function toggleWishlistAction(productId: string): Promise<WishlistResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, reason: "login" };

  const key = { userId_productId: { userId: user.id, productId } };
  const existing = await db.wishlistItem.findUnique({ where: key });

  if (existing) {
    await db.wishlistItem.delete({ where: key });
  } else {
    const product = await db.product.findFirst({
      where: { id: productId, status: "ACTIVE" },
      select: { id: true },
    });
    if (!product) return { ok: true, wishlisted: false };
    await db.wishlistItem.create({ data: { userId: user.id, productId } });
  }

  revalidatePath("/account/wishlist");
  return { ok: true, wishlisted: !existing };
}
