import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BannerForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { saveBannerAction } from "@/server/actions/admin/content";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Edit banner" };

export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await db.banner.findUnique({ where: { id } });
  if (!b) notFound();

  return (
    <>
      <PageHeader title="Edit banner" backHref="/admin/banners" />
      <BannerForm
        action={saveBannerAction.bind(null, b.id)}
        initial={{
          eyebrow: b.eyebrow ?? "",
          title: b.title,
          subtitle: b.subtitle ?? "",
          imageUrl: b.imageUrl,
          ctaLabel: b.ctaLabel ?? "",
          ctaHref: b.ctaHref ?? "",
          secondaryCtaLabel: b.secondaryCtaLabel ?? "",
          secondaryCtaHref: b.secondaryCtaHref ?? "",
          sortOrder: b.sortOrder,
          isActive: b.isActive,
        }}
      />
    </>
  );
}
