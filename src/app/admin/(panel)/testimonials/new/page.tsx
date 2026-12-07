import type { Metadata } from "next";
import { TestimonialForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { saveTestimonialAction } from "@/server/actions/admin/content";

export const metadata: Metadata = { title: "New testimonial" };

export default function NewTestimonialPage() {
  return (
    <>
      <PageHeader title="New testimonial" backHref="/admin/testimonials" />
      <TestimonialForm action={saveTestimonialAction.bind(null, null)} />
    </>
  );
}
