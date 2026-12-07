import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma, ProductStatus } from "@prisma/client";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { cn, formatPrice } from "@/lib/utils";
import { deleteProductAction } from "@/server/actions/admin/products";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Products" };

const statusTone = { ACTIVE: "green", DRAFT: "gold", ARCHIVED: "neutral" } as const;
const STATUSES: ProductStatus[] = ["ACTIVE", "DRAFT", "ARCHIVED"];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q, status } = await searchParams;
  const activeStatus = STATUSES.includes(status as ProductStatus)
    ? (status as ProductStatus)
    : undefined;

  const where: Prisma.ProductWhereInput = {
    ...(activeStatus ? { status: activeStatus } : {}),
    ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
  };

  const products = await db.product.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { orderBy: { sortOrder: "asc" } },
    },
  });

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage listings, variants, prices and stock."
        action={{ label: "Add product", href: "/admin/products/new" }}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[undefined, ...STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/products?status=${s}` : "/admin/products"}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium",
              activeStatus === s
                ? "border-earth-800 bg-earth-800 text-cream-50"
                : "border-earth-800/15 text-earth-700 bg-white",
            )}
          >
            {s ? s.charAt(0) + s.slice(1).toLowerCase() : "All"}
          </Link>
        ))}
        <form className="ml-auto">
          {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Search products…"
            className="border-earth-800/15 h-9 rounded-full border bg-white px-4 text-sm"
          />
        </form>
      </div>

      {products.length === 0 ? (
        <EmptyState
          message="No products found."
          action={{ label: "Add product", href: "/admin/products/new" }}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Product</Th>
              <Th>Category</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const prices = p.variants.map((v) => v.pricePaise);
              const stock = p.variants.reduce((sum, v) => sum + v.stock, 0);
              const min = prices.length ? Math.min(...prices) : null;
              const max = prices.length ? Math.max(...prices) : null;
              return (
                <tr key={p.id} className="hover:bg-cream-50">
                  <Td>
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                      <span className="bg-cream-100 relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                        {p.images[0] && (
                          <SmartImage
                            src={p.images[0].url}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        )}
                      </span>
                      <span>
                        <span className="text-earth-900 block font-medium hover:underline">
                          {p.name}
                        </span>
                        <span className="text-earth-500 text-xs">
                          {p.variants.length} variant{p.variants.length === 1 ? "" : "s"}
                          {p.isFeatured && " · ★ Featured"}
                        </span>
                      </span>
                    </Link>
                  </Td>
                  <Td className="text-earth-600">{p.category.name}</Td>
                  <Td>
                    {min === null
                      ? "—"
                      : min === max
                        ? formatPrice(min)
                        : `${formatPrice(min)} – ${formatPrice(max!)}`}
                  </Td>
                  <Td className={stock === 0 ? "text-kumkum-600 font-semibold" : undefined}>
                    {stock}
                  </Td>
                  <Td>
                    <Badge tone={statusTone[p.status]}>{p.status.toLowerCase()}</Badge>
                  </Td>
                  <Td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="text-earth-700 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      >
                        Edit
                      </Link>
                      <ConfirmActionButton action={deleteProductAction.bind(null, p.id)} />
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
