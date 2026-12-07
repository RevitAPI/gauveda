import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { savePageAction } from "@/server/actions/admin/content";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = await db.page.findUnique({ where: { id } });
  if (!page) notFound();

  return (
    <>
      <PageHeader title={page.title} backHref="/admin/pages" />
      <PageForm
        action={savePageAction.bind(null, page.id)}
        initial={{
          title: page.title,
          slug: page.slug,
          content: page.content,
          seoDescription: page.seoDescription ?? "",
          isPublished: page.isPublished,
        }}
      />
    </>
  );
}
