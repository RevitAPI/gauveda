"use server";

import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { productInput, type ProductInput } from "@/lib/validations/admin";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { handlePrismaError, revalidateStorefront } from "./utils";

function productData(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug,
    categoryId: input.categoryId,
    status: input.status,
    tagline: input.tagline ?? null,
    shortDescription: input.shortDescription ?? null,
    description: input.description,
    highlights: input.highlights,
    ingredients: input.ingredients ?? null,
    usage: input.usage ?? null,
    storage: input.storage ?? null,
    specs: input.specs as Prisma.InputJsonValue,
    gstRate: input.gstRate ?? null,
    hsnCode: input.hsnCode ?? null,
    isFeatured: input.isFeatured,
    sortOrder: input.sortOrder,
    seoTitle: input.seoTitle ?? null,
    seoDescription: input.seoDescription ?? null,
  };
}

function variantData(v: ProductInput["variants"][number], index: number, hasDefault: boolean) {
  return {
    name: v.name,
    sku: v.sku,
    pricePaise: v.price,
    mrpPaise: v.mrp ?? null,
    stock: v.stock,
    weightGrams: v.weightGrams ?? null,
    isActive: v.isActive,
    // Exactly one default variant: the flagged one, or the first.
    isDefault: hasDefault ? v.isDefault : index === 0,
    sortOrder: index,
  };
}

export async function saveProductAction(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = productInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const input = parsed.data;
  const hasDefault = input.variants.some((v) => v.isDefault);
  const images = input.images.map((img, i) => ({
    url: img.url,
    alt: img.alt ?? null,
    sortOrder: i,
  }));

  try {
    if (!id) {
      await db.product.create({
        data: {
          ...productData(input),
          variants: { create: input.variants.map((v, i) => variantData(v, i, hasDefault)) },
          images: { create: images },
        },
      });
    } else {
      await db.$transaction(
        async (tx) => {
          await tx.product.update({ where: { id }, data: productData(input) });

          // Sync variants: update kept ones, create new ones, delete removed ones.
          const keepIds = input.variants.flatMap((v) => (v.id ? [v.id] : []));
          await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: keepIds } } });
          for (const [i, v] of input.variants.entries()) {
            const data = variantData(v, i, hasDefault);
            if (v.id) {
              await tx.productVariant.update({ where: { id: v.id, productId: id }, data });
            } else {
              await tx.productVariant.create({ data: { ...data, productId: id } });
            }
          }

          await tx.productImage.deleteMany({ where: { productId: id } });
          await tx.productImage.createMany({
            data: images.map((img) => ({ ...img, productId: id })),
          });
          // Several sequential queries: allow for a remote (cloud) database's latency.
        },
        { timeout: 20_000, maxWait: 10_000 },
      );
    }
  } catch (e) {
    return handlePrismaError(e, "slug or SKU");
  }

  revalidateStorefront();
  redirect("/admin/products");
}

export async function deleteProductAction(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.product.delete({ where: { id } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  return { ok: true, message: "Product deleted." };
}

export async function setProductStatusAction(
  id: string,
  status: "DRAFT" | "ACTIVE" | "ARCHIVED",
): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.product.update({ where: { id }, data: { status } });
  } catch (e) {
    return handlePrismaError(e);
  }
  revalidateStorefront();
  return { ok: true };
}
