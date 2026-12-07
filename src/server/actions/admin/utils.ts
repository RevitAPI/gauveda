import "server-only";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import type { ActionState } from "@/lib/action-state";

/** Storefront pages read settings/catalog in the root layout, so refresh everything. */
export function revalidateStorefront() {
  revalidatePath("/", "layout");
}

/** Map well-known Prisma errors to friendly admin messages; rethrow anything else. */
export function handlePrismaError(error: unknown, uniqueField = "slug"): ActionState {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[] | undefined)?.join(", ") ?? uniqueField;
      return { ok: false, error: `Another record already uses this ${target}.` };
    }
    if (error.code === "P2003") {
      return { ok: false, error: "This record is still referenced by other data." };
    }
    if (error.code === "P2025") {
      return { ok: false, error: "Record not found. It may have been deleted." };
    }
  }
  throw error;
}
