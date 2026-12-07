"use server";

import { redirect } from "next/navigation";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { categoryInput } from "@/lib/validations/admin";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { handlePrismaError, revalidateStorefront } from "./utils";

export async function saveCategoryAction(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = categoryInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const data = {
    ...parsed.data,
    description: parsed.data.description ?? null,
    imageUrl: parsed.data.imageUrl ?? null,
    seoTitle: parsed.data.seoTitle ?? null,
    seoDescription: parsed.data.seoDescription ?? null,
  };

  try {
    if (id) await db.category.update({ where: { id }, data });
    else await db.category.create({ data });
  } catch (e) {
    return handlePrismaError(e);
  }

  revalidateStorefront();
  redirect("/admin/categories");
}

export async function deleteCategoryAction(id: string): Promise<ActionState> {
  await requireAdmin();
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) {
    return {
      ok: false,
      error: `Move or delete the ${count} product(s) in this category before deleting it.`,
    };
  }
  try {
    await db.category.delete({ where: { id } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  return { ok: true, message: "Category deleted." };
}
