"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { adminLoginInput } from "@/lib/validations/admin";
import { createSession, destroySession } from "@/server/auth/session";
import { db } from "@/server/db";

// Constant-cost comparison target so unknown emails take as long as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync("gauveda-timing-guard", 12);

export async function adminLoginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = adminLoginInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const valid = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !valid || user.role !== "ADMIN" || !user.isActive) {
    return { ok: false, error: "Invalid email or password." };
  }

  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession("admin", user.id);
  redirect("/admin");
}

export async function adminLogoutAction() {
  await destroySession("admin");
  redirect("/admin/login");
}
