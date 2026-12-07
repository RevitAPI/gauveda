import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { EnquiryStatusBadge } from "@/components/enquiry-status-badge";
import { ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "My Enquiries", robots: { index: false } };

const typeLabel = { PRODUCT: "Product enquiry", BULK: "Bulk order", CONTACT: "General" } as const;

export default async function EnquiriesPage() {
  const user = await requireUser("/account/enquiries");
  const enquiries = await db.enquiry.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true, slug: true } },
      variant: { select: { name: true } },
    },
    take: 50,
  });

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">My enquiries</h2>
      {enquiries.length === 0 ? (
        <div className="bg-cream-100 rounded-[var(--radius-card)] px-6 py-16 text-center">
          <MessageSquareText className="text-earth-400 mx-auto h-10 w-10" />
          <p className="text-earth-700 mt-4">No enquiries yet.</p>
          <ButtonLink href="/contact" className="mt-6">
            Contact us
          </ButtonLink>
        </div>
      ) : (
        <ul className="space-y-4">
          {enquiries.map((e) => (
            <li
              key={e.id}
              className="border-earth-800/10 rounded-[var(--radius-card)] border bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-earth-900 font-semibold">
                  {e.product ? (
                    <Link href={`/products/${e.product.slug}`} className="hover:underline">
                      {e.product.name}
                      {e.variant && ` — ${e.variant.name}`}
                    </Link>
                  ) : (
                    typeLabel[e.type]
                  )}
                </p>
                <EnquiryStatusBadge status={e.status} />
              </div>
              <p className="text-earth-500 mt-1 text-xs">
                {typeLabel[e.type]} · {formatDate(e.createdAt)}
              </p>
              <p className="text-earth-700 mt-3 line-clamp-3 text-sm whitespace-pre-line">
                {e.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
