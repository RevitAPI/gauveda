import type { Metadata } from "next";
import { PageForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { savePageAction } from "@/server/actions/admin/content";

export const metadata: Metadata = { title: "New page" };

export default function NewPagePage() {
  return (
    <>
      <PageHeader title="New page" backHref="/admin/pages" />
      <PageForm action={savePageAction.bind(null, null)} />
    </>
  );
}
