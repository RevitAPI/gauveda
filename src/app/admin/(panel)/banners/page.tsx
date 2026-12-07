import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { deleteBannerAction } from "@/server/actions/admin/content";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Home banners" };

export default async function BannersPage() {
  const banners = await db.banner.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <>
      <PageHeader
        title="Home banners"
        description="Slides in the home page hero carousel."
        action={{ label: "Add banner", href: "/admin/banners/new" }}
      />
      {banners.length === 0 ? (
        <EmptyState
          message="No banners yet."
          action={{ label: "Add banner", href: "/admin/banners/new" }}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <li
              key={b.id}
              className="border-earth-800/10 overflow-hidden rounded-2xl border bg-white"
            >
              <div className="bg-earth-900 relative aspect-[16/7]">
                <SmartImage
                  src={b.imageUrl}
                  alt=""
                  fill
                  sizes="50vw"
                  className="object-cover opacity-70"
                />
                <p className="font-display text-cream-50 absolute inset-x-4 bottom-3 line-clamp-2 text-lg font-semibold">
                  {b.title}
                </p>
              </div>
              <div className="flex items-center gap-2 p-3">
                {b.isActive ? <Badge tone="green">active</Badge> : <Badge>hidden</Badge>}
                <span className="text-earth-500 text-xs">Order {b.sortOrder}</span>
                <Link
                  href={`/admin/banners/${b.id}`}
                  className="text-earth-700 hover:bg-earth-800/5 ml-auto rounded-lg px-2.5 py-1.5 text-xs font-medium"
                >
                  Edit
                </Link>
                <ConfirmActionButton action={deleteBannerAction.bind(null, b.id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
