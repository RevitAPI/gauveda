import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestimonialForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { saveTestimonialAction } from "@/server/actions/admin/content";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Edit testimonial" };

export default async function EditTestimonialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await db.testimonial.findUnique({ where: { id } });
  if (!t) notFound();

  return (
    <>
      <PageHeader title="Edit testimonial" backHref="/admin/testimonials" />
      <TestimonialForm
        action={saveTestimonialAction.bind(null, t.id)}
        initial={{
          name: t.name,
          location: t.location ?? "",
          quote: t.quote,
          rating: t.rating,
          sortOrder: t.sortOrder,
          isActive: t.isActive,
        }}
      />
    </>
  );
}
