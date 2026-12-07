import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { deleteTestimonialAction } from "@/server/actions/admin/content";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  const items = await db.testimonial.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Customer quotes shown on the home page."
        action={{ label: "Add testimonial", href: "/admin/testimonials/new" }}
      />
      {items.length === 0 ? (
        <EmptyState
          message="No testimonials yet."
          action={{ label: "Add testimonial", href: "/admin/testimonials/new" }}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Customer</Th>
              <Th>Quote</Th>
              <Th>Rating</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id}>
                <Td className="whitespace-nowrap">
                  <span className="text-earth-900 font-medium">{t.name}</span>
                  {t.location && <span className="text-earth-500 block text-xs">{t.location}</span>}
                </Td>
                <Td className="text-earth-600 max-w-md">
                  <span className="line-clamp-2">{t.quote}</span>
                </Td>
                <Td>{"★".repeat(t.rating)}</Td>
                <Td>{t.isActive ? <Badge tone="green">shown</Badge> : <Badge>hidden</Badge>}</Td>
                <Td className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/testimonials/${t.id}`}
                      className="text-earth-700 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                    >
                      Edit
                    </Link>
                    <ConfirmActionButton action={deleteTestimonialAction.bind(null, t.id)} />
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
