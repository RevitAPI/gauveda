import type { Metadata } from "next";
import Link from "next/link";
import type { EnquiryStatus, EnquiryType, Prisma } from "@prisma/client";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { EnquiryStatusBadge } from "@/components/enquiry-status-badge";
import { formatPhone } from "@/lib/identifier";
import { cn, formatDateTime } from "@/lib/utils";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Enquiries" };

const STATUSES: EnquiryStatus[] = ["NEW", "CONTACTED", "CLOSED"];
const TYPES: EnquiryType[] = ["PRODUCT", "BULK", "CONTACT"];
const PAGE_SIZE = 25;

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as EnquiryStatus)
    ? (sp.status as EnquiryStatus)
    : undefined;
  const type = TYPES.includes(sp.type as EnquiryType) ? (sp.type as EnquiryType) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.EnquiryWhereInput = { ...(status && { status }), ...(type && { type }) };
  const [enquiries, total] = await Promise.all([
    db.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { product: { select: { name: true } }, variant: { select: { name: true } } },
    }),
    db.enquiry.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { status, type, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `/admin/enquiries?${s}` : "/admin/enquiries";
  };

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-3 py-1.5 text-xs font-medium",
      active
        ? "border-earth-800 bg-earth-800 text-cream-50"
        : "border-earth-800/15 text-earth-700 bg-white",
    );

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Product, bulk and contact enquiries from the website."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={href({ status: undefined, page: undefined })} className={chip(!status)}>
          All statuses
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={href({ status: s, page: undefined })} className={chip(status === s)}>
            {s.charAt(0) + s.slice(1).toLowerCase()}
          </Link>
        ))}
        <span className="bg-earth-800/10 mx-1 w-px" />
        <Link href={href({ type: undefined, page: undefined })} className={chip(!type)}>
          All types
        </Link>
        {TYPES.map((t) => (
          <Link key={t} href={href({ type: t, page: undefined })} className={chip(type === t)}>
            {t.charAt(0) + t.slice(1).toLowerCase()}
          </Link>
        ))}
      </div>

      {enquiries.length === 0 ? (
        <EmptyState message="No enquiries match these filters." />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Received</Th>
                <Th>Customer</Th>
                <Th>Type</Th>
                <Th>Regarding</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id} className="hover:bg-cream-50">
                  <Td className="text-earth-500 whitespace-nowrap">
                    <Link href={`/admin/enquiries/${e.id}`}>{formatDateTime(e.createdAt)}</Link>
                  </Td>
                  <Td>
                    <Link
                      href={`/admin/enquiries/${e.id}`}
                      className="text-earth-900 font-medium hover:underline"
                    >
                      {e.name}
                    </Link>
                    <span className="text-earth-500 block text-xs">
                      {formatPhone(e.phone) || e.phone}
                    </span>
                  </Td>
                  <Td className="text-earth-600 text-xs">{e.type.toLowerCase()}</Td>
                  <Td className="text-earth-700">
                    {e.product
                      ? `${e.product.name}${e.variant ? ` (${e.variant.name})` : ""}`
                      : "—"}
                  </Td>
                  <Td>
                    <EnquiryStatusBadge status={e.status} admin />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          {pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-earth-500">
                Page {page} of {pages} · {total} enquiries
              </span>
              <span className="flex gap-2">
                {page > 1 && (
                  <Link href={href({ page: String(page - 1) })} className={chip(false)}>
                    Previous
                  </Link>
                )}
                {page < pages && (
                  <Link href={href({ page: String(page + 1) })} className={chip(false)}>
                    Next
                  </Link>
                )}
              </span>
            </div>
          )}
        </>
      )}
    </>
  );
}
