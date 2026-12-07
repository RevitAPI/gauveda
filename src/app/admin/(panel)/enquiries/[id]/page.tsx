import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons";
import { EnquiryUpdateForm } from "@/components/admin/enquiry-update-form";
import { PageHeader, Panel } from "@/components/admin/ui";
import { formatPhone } from "@/lib/identifier";
import { formatDateTime, whatsappLink } from "@/lib/utils";
import { updateEnquiryAction } from "@/server/actions/admin/enquiries";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Enquiry" };

export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await db.enquiry.findUnique({
    where: { id },
    include: {
      product: { select: { id: true, name: true } },
      variant: { select: { name: true, sku: true } },
      user: { select: { id: true, name: true } },
    },
  });
  if (!e) notFound();

  const rows: [string, React.ReactNode][] = [
    ["Type", e.type.toLowerCase()],
    ["Received", formatDateTime(e.createdAt)],
    ["Name", e.name],
    [
      "Phone",
      <span key="p" className="flex items-center gap-3">
        <a href={`tel:+${e.phone}`} className="hover:underline">
          {formatPhone(e.phone) || e.phone}
        </a>
        <a
          href={whatsappLink(e.phone, `Namaste ${e.name}, this is Gauveda regarding your enquiry.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1f9e4f]"
        >
          <WhatsAppIcon className="h-4 w-4" /> WhatsApp
        </a>
      </span>,
    ],
    [
      "Email",
      e.email ? (
        <a href={`mailto:${e.email}`} className="hover:underline">
          {e.email}
        </a>
      ) : (
        "—"
      ),
    ],
    ["City", e.city ?? "—"],
    ["Quantity", e.quantity ?? "—"],
    [
      "Product",
      e.product ? (
        <Link href={`/admin/products/${e.product.id}`} className="text-leaf-600 hover:underline">
          {e.product.name}
          {e.variant && ` — ${e.variant.name} (${e.variant.sku})`}
        </Link>
      ) : (
        "—"
      ),
    ],
    ["Account", e.user ? (e.user.name ?? "Registered customer") : "Guest"],
  ];

  return (
    <>
      <PageHeader title={`Enquiry from ${e.name}`} backHref="/admin/enquiries" />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Message">
            <p className="text-earth-800 text-sm leading-6 whitespace-pre-line">{e.message}</p>
          </Panel>
          <Panel title="Details">
            <dl className="divide-earth-800/5 -my-2 divide-y text-sm">
              {rows.map(([label, value]) => (
                <div key={label} className="grid grid-cols-3 gap-4 py-2.5">
                  <dt className="text-earth-500">{label}</dt>
                  <dd className="text-earth-900 col-span-2">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
        <Panel title="Follow-up">
          <EnquiryUpdateForm
            action={updateEnquiryAction.bind(null, e.id)}
            status={e.status}
            adminNotes={e.adminNotes ?? ""}
          />
        </Panel>
      </div>
    </>
  );
}
