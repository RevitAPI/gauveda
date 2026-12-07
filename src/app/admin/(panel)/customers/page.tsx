import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { CustomerStatusToggle } from "@/components/admin/customer-status-toggle";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { formatPhone } from "@/lib/identifier";
import { cn, formatDate } from "@/lib/utils";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Customers" };

const PAGE_SIZE = 25;

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q.replace(/\D/g, "") || q } },
          ],
        }
      : {}),
  };

  const [customers, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { orders: true, enquiries: true, wishlist: true } } },
    }),
    db.user.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (n: number) =>
    `/admin/customers?${new URLSearchParams({ ...(q ? { q } : {}), page: String(n) })}`;
  const chip = cn(
    "border-earth-800/15 text-earth-700 rounded-full border bg-white px-3 py-1.5 text-xs font-medium",
  );

  return (
    <>
      <PageHeader
        title="Customers"
        description={`${total} registered customer${total === 1 ? "" : "s"}`}
      />
      <form className="mb-4">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name, email or phone…"
          className="border-earth-800/15 h-10 w-full max-w-sm rounded-full border bg-white px-4 text-sm"
        />
      </form>
      {customers.length === 0 ? (
        <EmptyState message="No customers found." />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Customer</Th>
                <Th>Contact</Th>
                <Th>Joined</Th>
                <Th>Last login</Th>
                <Th>Orders</Th>
                <Th>Enquiries</Th>
                <Th>Wishlist</Th>
                <Th className="text-right">Status</Th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <Td className="text-earth-900 font-medium">
                    {c.name ?? <span className="text-earth-400">—</span>}
                  </Td>
                  <Td className="text-earth-600 text-xs">
                    {c.phone && <span className="block">{formatPhone(c.phone)}</span>}
                    {c.email && <span className="block">{c.email}</span>}
                  </Td>
                  <Td className="text-earth-500">{formatDate(c.createdAt)}</Td>
                  <Td className="text-earth-500">
                    {c.lastLoginAt ? formatDate(c.lastLoginAt) : "—"}
                  </Td>
                  <Td>{c._count.orders}</Td>
                  <Td>{c._count.enquiries}</Td>
                  <Td>{c._count.wishlist}</Td>
                  <Td className="text-right">
                    <CustomerStatusToggle id={c.id} isActive={c.isActive} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          {pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-earth-500">
                Page {page} of {pages}
              </span>
              <span className="flex gap-2">
                {page > 1 && (
                  <Link href={pageHref(page - 1)} className={chip}>
                    Previous
                  </Link>
                )}
                {page < pages && (
                  <Link href={pageHref(page + 1)} className={chip}>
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
