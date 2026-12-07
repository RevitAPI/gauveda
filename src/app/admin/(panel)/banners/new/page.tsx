import type { Metadata } from "next";
import { BannerForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { saveBannerAction } from "@/server/actions/admin/content";

export const metadata: Metadata = { title: "New banner" };

export default function NewBannerPage() {
  return (
    <>
      <PageHeader title="New banner" backHref="/admin/banners" />
      <BannerForm action={saveBannerAction.bind(null, null)} />
    </>
  );
}
