"use server";

import { redirect } from "next/navigation";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { bannerInput, pageInput, testimonialInput } from "@/lib/validations/admin";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { handlePrismaError, revalidateStorefront } from "./utils";

const nullify = <T extends Record<string, unknown>>(obj: T) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === undefined ? null : v])) as {
    [K in keyof T]-?: Exclude<T[K], undefined> | null;
  };

// ─── Banners ─────────────────────────────────────────────────

export async function saveBannerAction(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = bannerInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const { title, imageUrl, sortOrder, isActive, ...optional } = parsed.data;
  const data = { title, imageUrl, sortOrder, isActive, ...nullify(optional) };

  try {
    if (id) await db.banner.update({ where: { id }, data });
    else await db.banner.create({ data });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  redirect("/admin/banners");
}

export async function deleteBannerAction(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.banner.delete({ where: { id } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  return { ok: true, message: "Banner deleted." };
}

// ─── Testimonials ────────────────────────────────────────────

export async function saveTestimonialAction(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = testimonialInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const data = { ...parsed.data, location: parsed.data.location ?? null };
  try {
    if (id) await db.testimonial.update({ where: { id }, data });
    else await db.testimonial.create({ data });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  redirect("/admin/testimonials");
}

export async function deleteTestimonialAction(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.testimonial.delete({ where: { id } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  return { ok: true, message: "Testimonial deleted." };
}

// ─── Pages ───────────────────────────────────────────────────

export async function savePageAction(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = pageInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const data = { ...parsed.data, seoDescription: parsed.data.seoDescription ?? null };
  try {
    if (id) await db.page.update({ where: { id }, data });
    else await db.page.create({ data });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  redirect("/admin/pages");
}

export async function deletePageAction(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.page.delete({ where: { id } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  return { ok: true, message: "Page deleted." };
}
