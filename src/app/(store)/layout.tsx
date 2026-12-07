import { Suspense } from "react";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { WhatsAppFab } from "@/components/store/whatsapp-fab";
import { getCategories } from "@/server/queries/catalog";
import { getSettings } from "@/server/queries/settings";

// Storefront reads the session cookie and live settings on every request.
export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="focus:bg-earth-800 focus:text-cream-50 sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Suspense>
        <SiteHeader
          announcement={settings.announcement}
          orderingEnabled={settings.orderingEnabled}
        />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} categories={categories} />
      <WhatsAppFab number={settings.whatsapp} />
    </div>
  );
}
