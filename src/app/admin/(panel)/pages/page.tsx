import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { PageHeader, Table, Td, Th } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { deletePageAction } from "@/server/actions/admin/content";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Pages" };

export default async function PagesPage() {
  const pages = await db.page.findMany({ orderBy: { title: "asc" } });

  return (
    <>
      <PageHeader
        title="Pages"
        description="Our Story and policy pages. The Returns policy is edited in Settings."
        action={{ label: "Add page", href: "/admin/pages/new" }}
      />
      <Table>
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>URL</Th>
            <Th>Updated</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {pages.map((p) => {
            const url = p.slug === "our-story" ? "/our-story" : `/policies/${p.slug}`;
            return (
              <tr key={p.id}>
                <Td>
                  <Link
                    href={`/admin/pages/${p.id}`}
                    className="text-earth-900 font-medium hover:underline"
                  >
                    {p.title}
                  </Link>
                </Td>
                <Td>
                  <Link
                    href={url}
                    target="_blank"
                    className="text-leaf-600 font-mono text-xs hover:underline"
                  >
                    {url}
                  </Link>
                </Td>
                <Td className="text-earth-500">{formatDate(p.updatedAt)}</Td>
                <Td>
                  {p.isPublished ? <Badge tone="green">published</Badge> : <Badge>draft</Badge>}
                </Td>
                <Td className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/pages/${p.id}`}
                      className="text-earth-700 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                    >
                      Edit
                    </Link>
                    {p.slug !== "our-story" && (
                      <ConfirmActionButton action={deletePageAction.bind(null, p.id)} />
                    )}
                  </div>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
}
