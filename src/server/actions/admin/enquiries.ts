"use server";

import { revalidatePath } from "next/cache";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { enquiryUpdateInput } from "@/lib/validations/admin";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { handlePrismaError } from "./utils";

export async function updateEnquiryAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = enquiryUpdateInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  try {
    await db.enquiry.update({
      where: { id },
      data: { status: parsed.data.status, adminNotes: parsed.data.adminNotes ?? null },
    });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { ok: true, message: "Enquiry updated." };
}
