"use server";

import { revalidatePath } from "next/cache";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { addressInput } from "@/lib/validations/ordering";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

const MAX_ADDRESSES = 10;

function refresh() {
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
}

export async function saveAddressAction(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser("/account/addresses");
  const parsed = addressInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const { isDefault, ...fields } = parsed.data;
  const data = { ...fields, line2: fields.line2 ?? null, landmark: fields.landmark ?? null };

  const existingCount = await db.address.count({ where: { userId: user.id } });
  if (!id && existingCount >= MAX_ADDRESSES) {
    return { ok: false, error: `You can save up to ${MAX_ADDRESSES} addresses.` };
  }
  // First address is always the default
  const makeDefault = isDefault || existingCount === 0;

  const saved = await db.$transaction(async (tx) => {
    if (makeDefault) {
      await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    }
    if (id) {
      const owned = await tx.address.findFirst({ where: { id, userId: user.id } });
      if (!owned) return null;
      return tx.address.update({
        where: { id },
        data: { ...data, ...(makeDefault ? { isDefault: true } : {}) },
      });
    }
    return tx.address.create({ data: { ...data, userId: user.id, isDefault: makeDefault } });
  });
  if (!saved) return { ok: false, error: "Address not found." };

  // Keep the profile name filled for customers who never set one
  if (!user.name) await db.user.update({ where: { id: user.id }, data: { name: data.fullName } });

  refresh();
  return { ok: true, message: "Address saved.", data: { addressId: saved.id } };
}

export async function deleteAddressAction(id: string): Promise<ActionState> {
  const user = await requireUser("/account/addresses");
  const address = await db.address.findFirst({ where: { id, userId: user.id } });
  if (!address) return { ok: false, error: "Address not found." };

  await db.address.delete({ where: { id } });
  if (address.isDefault) {
    const next = await db.address.findFirst({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    });
    if (next) await db.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  refresh();
  return { ok: true, message: "Address deleted." };
}

export async function setDefaultAddressAction(id: string): Promise<ActionState> {
  const user = await requireUser("/account/addresses");
  const owned = await db.address.findFirst({ where: { id, userId: user.id } });
  if (!owned) return { ok: false, error: "Address not found." };
  await db.$transaction([
    db.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } }),
    db.address.update({ where: { id }, data: { isDefault: true } }),
  ]);
  refresh();
  return { ok: true };
}
