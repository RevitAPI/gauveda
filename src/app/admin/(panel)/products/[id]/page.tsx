import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";
import { paiseToRupees } from "@/lib/utils";
import { saveProductAction } from "@/server/actions/admin/products";
import { db } from "@/server/db";
import { getSettings } from "@/server/queries/settings";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, settings] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        variants: { orderBy: { sortOrder: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    getSettings(),
  ]);
  if (!product) notFound();

  const specs = Array.isArray(product.specs)
    ? (product.specs as { label: string; value: string }[])
    : [];

  const initial: ProductFormValues = {
    name: product.name,
    slug: product.slug,
    categoryId: product.categoryId,
    status: product.status,
    tagline: product.tagline ?? "",
    shortDescription: product.shortDescription ?? "",
    description: product.description,
    highlights: product.highlights,
    ingredients: product.ingredients ?? "",
    usage: product.usage ?? "",
    storage: product.storage ?? "",
    specs,
    gstRate: product.gstRate === null ? "" : String(Number(product.gstRate)),
    hsnCode: product.hsnCode ?? "",
    isFeatured: product.isFeatured,
    sortOrder: product.sortOrder,
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    variants: product.variants.map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku,
      price: String(paiseToRupees(v.pricePaise)),
      mrp: v.mrpPaise === null ? "" : String(paiseToRupees(v.mrpPaise)),
      stock: String(v.stock),
      weightGrams: v.weightGrams === null ? "" : String(v.weightGrams),
      isDefault: v.isDefault,
      isActive: v.isActive,
    })),
    images: product.images.map((i) => ({ url: i.url, alt: i.alt ?? "" })),
  };

  return (
    <>
      <PageHeader title={product.name} backHref="/admin/products" />
      {product.status === "ACTIVE" && (
        <Link
          href={`/products/${product.slug}`}
          target="_blank"
          className="text-leaf-600 -mt-4 mb-6 inline-flex items-center gap-1 text-sm hover:underline"
        >
          View in store <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      )}
      <ProductForm
        action={saveProductAction.bind(null, product.id)}
        categories={categories}
        initial={initial}
        defaultGstRate={settings.defaultGstRate}
      />
    </>
  );
}
