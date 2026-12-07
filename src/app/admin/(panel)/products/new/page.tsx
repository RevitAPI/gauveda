import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { saveProductAction } from "@/server/actions/admin/products";
import { db } from "@/server/db";
import { getSettings } from "@/server/queries/settings";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  const [categories, settings] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    getSettings(),
  ]);

  return (
    <>
      <PageHeader title="New product" backHref="/admin/products" />
      {categories.length === 0 ? (
        <EmptyState
          message="Create a category before adding products."
          action={{ label: "Add category", href: "/admin/categories/new" }}
        />
      ) : (
        <ProductForm
          action={saveProductAction.bind(null, null)}
          categories={categories}
          defaultGstRate={settings.defaultGstRate}
        />
      )}
    </>
  );
}
