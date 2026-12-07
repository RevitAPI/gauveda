import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { EnquiryForm } from "@/components/store/enquiry-form";
import { whatsappLink } from "@/lib/utils";
import { getViewer } from "@/server/queries/viewer";

export const metadata: Metadata = {
  title: "Contact Us & Bulk Orders",
  description:
    "Contact Gauveda Enterprises for bulk, temple and corporate orders of A2 Bilona Ghee and Panchagavya crafts.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const [{ type }, { settings, user }] = await Promise.all([searchParams, getViewer()]);
  const isBulk = type === "bulk";

  const cards = [
    {
      icon: Phone,
      title: "Call us",
      body: settings.phone,
      href: `tel:${settings.phone.replace(/\s/g, "")}`,
    },
    {
      icon: WhatsAppIcon,
      title: "WhatsApp",
      body: "Chat with our team",
      href: whatsappLink(settings.whatsapp),
    },
    {
      icon: Mail,
      title: "Email",
      body: `${settings.supportEmail}\n${settings.salesEmail}`,
      href: `mailto:${settings.supportEmail}`,
    },
    { icon: MapPin, title: "Visit", body: settings.address },
  ];

  return (
    <>
      <section className="bg-jute border-earth-800/10 border-b">
        <div className="container-page py-14">
          <h1 className="text-4xl font-semibold sm:text-5xl">
            {isBulk ? "Bulk & Corporate Orders" : "Contact Us"}
          </h1>
          <p className="text-earth-600 mt-3 max-w-2xl">
            {isBulk
              ? "Planning Diwali gifting, temple supplies or a retail partnership? Share your requirement and our sales team will get back with the best pricing."
              : "Questions about our ghee or Panchagavya crafts? We'd love to hear from you."}
          </p>
        </div>
      </section>

      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {cards.map(({ icon: Icon, title, body, href }) => {
            const content = (
              <>
                <span className="bg-cream-100 text-earth-700 flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="text-earth-900 block font-semibold">{title}</span>
                  <span className="text-earth-600 block text-sm whitespace-pre-line">{body}</span>
                </span>
              </>
            );
            return href ? (
              <a
                key={title}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="border-earth-800/10 hover:border-earth-800/30 flex gap-4 rounded-2xl border bg-white p-5 transition-colors"
              >
                {content}
              </a>
            ) : (
              <div
                key={title}
                className="border-earth-800/10 flex gap-4 rounded-2xl border bg-white p-5"
              >
                {content}
              </div>
            );
          })}
          <p className="text-earth-500 flex items-center gap-2 px-1 text-sm">
            <Clock className="h-4 w-4" /> We usually respond within 24 hours.
          </p>
        </div>

        <div className="border-earth-800/10 rounded-[1.75rem] border bg-white p-6 sm:p-10">
          <h2 className="text-2xl font-semibold">
            {isBulk ? "Bulk order enquiry" : "Send us a message"}
          </h2>
          <div className="mt-6">
            <EnquiryForm
              key={isBulk ? "bulk" : "contact"}
              type={isBulk ? "BULK" : "CONTACT"}
              defaults={user ?? undefined}
              showQuantity={isBulk}
              submitLabel={isBulk ? "Request a quote" : "Send message"}
            />
          </div>
        </div>
      </div>
    </>
  );
}
