import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/category-form";
import { PageHeader } from "@/components/admin/ui";
import { saveCategoryAction } from "@/server/actions/admin/categories";

export const metadata: Metadata = { title: "New category" };

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader title="New category" backHref="/admin/categories" />
      <CategoryForm action={saveCategoryAction.bind(null, null)} />
    </>
  );
}
