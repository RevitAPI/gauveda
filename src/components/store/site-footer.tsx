import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/utils";
import type { Settings } from "@/server/queries/settings";
import { Logo } from "./logo";

type CategoryLink = { name: string; slug: string };

export function SiteFooter({
  settings,
  categories,
}: {
  settings: Settings;
  categories: CategoryLink[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-earth-900 text-cream-200 mt-24">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-cream-300/80 max-w-xs text-sm leading-6">
            {settings.tagline}. Authentic A2 Bilona Ghee and eco-friendly sacred Panchagavya crafts
            from our gaushala in Kasumbhi, Haryana.
          </p>
          <div className="flex gap-2">
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:bg-cream-50/10 rounded-full p-2"
              >
                <InstagramIcon className="h-5 w-5" />
              </a>
            )}
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="hover:bg-cream-50/10 rounded-full p-2"
              >
                <FacebookIcon className="h-5 w-5" />
              </a>
            )}
            <a
              href={whatsappLink(settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="hover:bg-cream-50/10 rounded-full p-2"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-cream-50 mb-4 font-sans text-sm font-semibold tracking-wider uppercase">
            Shop
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/shop" className="hover:text-ghee-300">
                All Products
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop?category=${c.slug}`} className="hover:text-ghee-300">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-cream-50 mb-4 font-sans text-sm font-semibold tracking-wider uppercase">
            Help
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              ["Our Story", "/our-story"],
              ["Bulk & Corporate Orders", "/contact?type=bulk"],
              ["Contact Us", "/contact"],
              ["Shipping Policy", "/policies/shipping-policy"],
              ["Return & Refund Policy", "/policies/returns"],
              ["Privacy Policy", "/policies/privacy-policy"],
              ["Terms & Conditions", "/policies/terms"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href!} className="hover:text-ghee-300">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-cream-50 mb-4 font-sans text-sm font-semibold tracking-wider uppercase">
            Get in touch
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="text-ghee-400 mt-0.5 h-4 w-4 shrink-0" />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="text-ghee-400 mt-0.5 h-4 w-4 shrink-0" />
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-ghee-300">
                {settings.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="text-ghee-400 mt-0.5 h-4 w-4 shrink-0" />
              <span className="space-y-1">
                <a href={`mailto:${settings.supportEmail}`} className="hover:text-ghee-300 block">
                  {settings.supportEmail}
                </a>
                <a href={`mailto:${settings.salesEmail}`} className="hover:text-ghee-300 block">
                  {settings.salesEmail}
                </a>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-cream-50/10 border-t">
        <div className="container-page text-cream-300/70 flex flex-col gap-2 py-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.legalName}. All rights reserved.
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            {settings.fssaiNumber && <span>FSSAI Lic. No. {settings.fssaiNumber}</span>}
            {settings.gstin && <span>GSTIN {settings.gstin}</span>}
          </p>
        </div>
      </div>
    </footer>
  );
}
