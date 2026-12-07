import { ArrowRight } from "lucide-react";
import { HeroCarousel } from "@/components/store/home/hero-carousel";
import {
  BilonaProcess,
  BulkOrderBand,
  CategoryTiles,
  CraftStory,
  QualityPromise,
  SectionHeading,
  Testimonials,
  ValuePillars,
} from "@/components/store/home/sections";
import { ProductGrid } from "@/components/store/product-grid";
import { ButtonLink } from "@/components/ui/button";
import { getCategories, getProducts } from "@/server/queries/catalog";
import { getActiveBanners, getActiveTestimonials } from "@/server/queries/content";
import { getViewer } from "@/server/queries/viewer";

export default async function HomePage() {
  const [banners, categories, featured, testimonials, viewer] = await Promise.all([
    getActiveBanners(),
    getCategories(),
    getProducts({ featured: true, take: 4 }),
    getActiveTestimonials(),
    getViewer(),
  ]);

  return (
    <>
      <HeroCarousel slides={banners} />
      <ValuePillars />
      <CategoryTiles categories={categories} />

      {featured.length > 0 && (
        <section className="container-page pb-20">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading align="left" eyebrow="Bestsellers" title="Sacred favourites" />
            <ButtonLink href="/shop" variant="outline" size="sm">
              View all products <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="mt-10">
            <ProductGrid
              products={featured}
              hidePrice={viewer.hidePrice}
              wishlistIds={viewer.wishlistIds}
            />
          </div>
        </section>
      )}

      <BilonaProcess />
      <CraftStory />
      <Testimonials items={testimonials} />
      <QualityPromise />
      <BulkOrderBand phone={viewer.settings.phone} />
    </>
  );
}
