import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { getPublishedPage } from "@/server/queries/content";
import { getSettings } from "@/server/queries/settings";

type Params = Promise<{ slug: string }>;

/**
 * "returns" (Return & Refund Policy) is edited in Admin → Settings; everything else is an
 * admin-edited Page. Policy text is shown exactly as written — each policy carries its own
 * dates, so no automatic "last updated" line is added.
 */
async function loadPolicy(slug: string) {
  if (slug === "returns") {
    const s = await getSettings();
    if (!s.returnPolicy) return null;
    return { title: "Return & Refund Policy", content: s.returnPolicy };
  }
  const page = await getPublishedPage(slug);
  return page ? { title: page.title, content: page.content } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const policy = await loadPolicy(slug);
  return {
    title: policy?.title ?? "Policy",
    alternates: { canonical: `/policies/${slug}` },
  };
}

export default async function PolicyPage({ params }: { params: Params }) {
  const { slug } = await params;
  const policy = await loadPolicy(slug);
  if (!policy) notFound();

  return (
    <div className="container-page py-14">
      <article className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-semibold">{policy.title}</h1>
        <Markdown content={policy.content} className="mt-8" />
      </article>
    </div>
  );
}
