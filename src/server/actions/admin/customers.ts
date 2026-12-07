"use server";

import { revalidatePath } from "next/cache";
import type { ActionState } from "@/lib/action-state";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { handlePrismaError } from "./utils";

export async function setCustomerActiveAction(id: string, isActive: boolean): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.user.update({ where: { id, role: "CUSTOMER" }, data: { isActive } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidatePath("/admin/customers");
  return { ok: true, message: isActive ? "Customer enabled." : "Customer disabled." };
}
