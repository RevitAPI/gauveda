import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { SectionHeading } from "@/components/store/home/sections";
import { ProductGallery } from "@/components/store/product/product-gallery";
import { PurchasePanel } from "@/components/store/product/purchase-panel";
import { ProductGrid } from "@/components/store/product-grid";
import { absoluteUrl, formatPrice } from "@/lib/utils";
import { getProductBySlug, getRelatedProducts } from "@/server/queries/catalog";
import { deliverySummary } from "@/server/queries/settings";
import { getViewer } from "@/server/queries/viewer";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const image = product.images[0]?.url;
  return {
    title: product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.shortDescription ?? undefined,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.seoTitle ?? product.name,
      description: product.seoDescription ?? product.shortDescription ?? undefined,
      images: image && !image.endsWith(".svg") ? [image] : undefined,
    },
  };
}

type Spec = { label: string; value: string };

function asSpecs(value: unknown): Spec[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (s): s is Spec => typeof s?.label === "string" && typeof s?.value === "string",
  );
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [viewer, related] = await Promise.all([
    getViewer(),
    getRelatedProducts(product.id, product.categoryId),
  ]);
  const { settings, user, hidePrice } = viewer;

  const gstRate = product.gstRate ?? settings.defaultGstRate;
  const taxNote = settings.pricesIncludeTax
    ? "Inclusive of all taxes"
    : `Exclusive of GST (${gstRate}%)`;

  const codLine = settings.codEnabled
    ? `Cash on Delivery available${settings.codFeePaise > 0 ? ` (+${formatPrice(settings.codFeePaise)})` : ""}`
    : null;
  const returnLine = settings.returnsEnabled
    ? `Easy ${settings.returnWindowDays}-day replacement on damaged items`
    : null;

  const specs = asSpecs(product.specs);
  const details = [
    { title: "Description", body: product.description, open: true },
    { title: "Ingredients", body: product.ingredients },
    { title: "How to use", body: product.usage },
    { title: "Storage", body: product.storage },
    settings.returnsEnabled && settings.returnPolicy
      ? { title: "Returns & replacements", body: settings.returnPolicy }
      : null,
  ].filter((d): d is { title: string; body: string; open?: boolean } => Boolean(d?.body));

  const prices = product.variants.map((v) => v.pricePaise);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription ?? product.description.slice(0, 300),
    image: product.images.map((i) => absoluteUrl(i.url)),
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: "Gauveda" },
    category: product.category.name,
    ...(prices.length && !hidePrice
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: Math.min(...prices) / 100,
            highPrice: Math.max(...prices) / 100,
            offerCount: prices.length,
            availability: product.variants.some((v) => v.stock > 0)
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped is safe inside a script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="container-page py-8 sm:py-12">
        <nav className="text-earth-500 mb-6 text-xs" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-earth-800">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href={`/shop?category=${product.category.slug}`} className="hover:text-earth-800">
            {product.category.name}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-earth-800">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="min-w-0">
            <p className="text-leaf-600 text-xs font-semibold tracking-[0.2em] uppercase">
              {product.category.name}
            </p>
            <h1 className="mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
              {product.name}
            </h1>
            {product.tagline && <p className="text-earth-600 mt-2 italic">{product.tagline}</p>}
            {product.shortDescription && (
              <p className="text-earth-700 mt-5 text-[15px] leading-7">
                {product.shortDescription}
              </p>
            )}

            {product.highlights.length > 0 && (
              <ul className="mt-5 space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="text-earth-800 flex gap-2.5 text-sm">
                    <span className="bg-ghee-500 mt-2 h-1.5 w-1.5 shrink-0 rounded-full" />
                    {h}
                  </li>
                ))}
              </ul>
            )}

            <div className="border-earth-800/10 mt-8 border-t pt-8">
              <PurchasePanel
                product={{ id: product.id, name: product.name, slug: product.slug }}
                variants={product.variants}
                hidePrice={hidePrice}
                taxNote={taxNote}
                wishlisted={viewer.wishlistIds.has(product.id)}
                whatsapp={settings.whatsapp}
                deliveryLine={deliverySummary(settings, formatPrice)}
                deliveryEstimate={settings.deliveryEstimate}
                codLine={codLine}
                returnLine={returnLine}
                user={user ? { name: user.name, phone: user.phone, email: user.email } : null}
                orderingEnabled={settings.orderingEnabled}
              />
            </div>

            {specs.length > 0 && (
              <dl className="border-earth-800/10 bg-earth-800/10 mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border text-sm">
                {specs.map((s) => (
                  <div key={s.label} className="bg-white p-4">
                    <dt className="text-earth-500 text-xs">{s.label}</dt>
                    <dd className="text-earth-900 mt-0.5 font-medium">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="divide-earth-800/10 border-earth-800/10 mt-8 divide-y border-y">
              {details.map((d) => (
                <details key={d.title} open={d.open} className="group py-1">
                  <summary className="text-earth-900 flex cursor-pointer list-none items-center justify-between py-4 font-semibold">
                    {d.title}
                    <ChevronDown className="text-earth-500 h-5 w-5 transition-transform group-open:rotate-180" />
                  </summary>
                  <Markdown content={d.body} className="pb-4 text-sm" />
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="container-page py-16">
          <SectionHeading align="left" eyebrow="You may also like" title="Complete your pooja" />
          <div className="mt-10">
            <ProductGrid
              products={related}
              hidePrice={hidePrice}
              wishlistIds={viewer.wishlistIds}
            />
          </div>
        </section>
      )}
    </>
  );
}
