import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { deleteCategoryAction } from "@/server/actions/admin/categories";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <>
      <PageHeader
        title="Categories"
        description="Group products for navigation and filtering."
        action={{ label: "Add category", href: "/admin/categories/new" }}
      />
      {categories.length === 0 ? (
        <EmptyState
          message="No categories yet."
          action={{ label: "Add category", href: "/admin/categories/new" }}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Slug</Th>
              <Th>Products</Th>
              <Th>Order</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <Td>
                  <Link
                    href={`/admin/categories/${c.id}`}
                    className="text-earth-900 font-medium hover:underline"
                  >
                    {c.name}
                  </Link>
                </Td>
                <Td className="text-earth-500 font-mono text-xs">{c.slug}</Td>
                <Td>{c._count.products}</Td>
                <Td>{c.sortOrder}</Td>
                <Td>{c.isActive ? <Badge tone="green">visible</Badge> : <Badge>hidden</Badge>}</Td>
                <Td className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/categories/${c.id}`}
                      className="text-earth-700 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                    >
                      Edit
                    </Link>
                    <ConfirmActionButton action={deleteCategoryAction.bind(null, c.id)} />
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
