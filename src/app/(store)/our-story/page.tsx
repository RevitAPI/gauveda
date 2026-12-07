import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { BilonaProcess, QualityPromise } from "@/components/store/home/sections";
import { SmartImage } from "@/components/ui/smart-image";
import { getPublishedPage } from "@/server/queries/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage("our-story");
  return {
    title: page?.title ?? "Our Story",
    description: page?.seoDescription ?? undefined,
    alternates: { canonical: "/our-story" },
  };
}

export default async function OurStoryPage() {
  const page = await getPublishedPage("our-story");
  if (!page) notFound();

  return (
    <>
      <section className="bg-earth-900 relative isolate overflow-hidden">
        <SmartImage
          src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=2000&q=80&auto=format&fit=crop"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover opacity-40"
        />
        <div className="container-page py-24 sm:py-32">
          <p className="text-ghee-300 text-xs font-semibold tracking-[0.25em] uppercase">
            Kasumbhi Gaushala • Bhiwani, Haryana
          </p>
          <h1 className="text-cream-50 mt-4 max-w-3xl text-4xl font-semibold sm:text-6xl">
            {page.title}
          </h1>
        </div>
      </section>
      <section className="container-page py-16">
        <Markdown content={page.content} className="mx-auto max-w-3xl text-base leading-8" />
      </section>
      <BilonaProcess />
      <QualityPromise />
    </>
  );
}
