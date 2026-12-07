import Link from "next/link";
import {
  ArrowRight,
  Droplets,
  Flame,
  HandHeart,
  Leaf,
  Milk,
  Quote,
  ShieldCheck,
  Sprout,
  Star,
  Sun,
  Wind,
} from "lucide-react";
import { DiyaDivider } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-2xl text-center", className)}>
      {eyebrow && (
        <p className="text-leaf-600 mb-3 text-xs font-semibold tracking-[0.22em] uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl leading-tight font-semibold text-balance sm:text-4xl">{title}</h2>
      {align === "center" && <DiyaDivider className="mt-4" />}
      {description && <p className="text-earth-600 mt-4 text-base leading-7">{description}</p>}
    </div>
  );
}

const pillars = [
  { icon: Milk, title: "100% Pure A2 Milk", text: "Only from indigenous desi cow breeds" },
  { icon: Droplets, title: "Vedic Bilona Method", text: "Hand-churned curd-to-ghee process" },
  { icon: Wind, title: "Zero Synthetic Charcoal", text: "Clean-burning sambrani cups" },
  { icon: Sprout, title: "100% Biodegradable", text: "Crafts that return to the earth" },
  { icon: HandHeart, title: "Direct From Gaushala", text: "Made in Kasumbhi, Bhiwani" },
];

export function ValuePillars() {
  return (
    <section className="border-earth-800/10 bg-cream-100 border-b">
      <div className="container-page flex snap-x scrollbar-none gap-6 overflow-x-auto py-6 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {pillars.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex min-w-[220px] snap-start items-center gap-3 lg:min-w-0">
            <span className="border-ghee-500/40 text-earth-700 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-white">
              <Icon className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <div>
              <p className="text-earth-900 text-sm font-semibold">{title}</p>
              <p className="text-earth-500 text-xs">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

type CategoryTile = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  _count: { products: number };
};

export function CategoryTiles({ categories }: { categories: CategoryTile[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="container-page py-20">
      <SectionHeading
        eyebrow="Shop by category"
        title="Offerings from the Gaushala"
        description="From golden Bilona ghee to sacred crafts shaped by hand — every product begins with our desi cows."
      />
      <div
        className={cn(
          "mt-12 grid gap-5 sm:grid-cols-2",
          categories.length === 2 ? "mx-auto max-w-5xl" : "lg:grid-cols-3",
        )}
      >
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.slug}`}
            className="group bg-earth-900 relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-[var(--radius-card)] p-6"
          >
            {c.imageUrl && (
              <SmartImage
                src={c.imageUrl}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="-z-10 object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
              />
            )}
            <div className="from-earth-900/85 via-earth-900/25 absolute inset-0 -z-10 bg-gradient-to-t to-transparent" />
            <div>
              <h3 className="text-cream-50 text-2xl font-semibold">{c.name}</h3>
              <p className="text-cream-200 mt-1 flex items-center gap-1.5 text-sm">
                {c._count.products} {c._count.products === 1 ? "product" : "products"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const bilonaSteps = [
  {
    icon: Milk,
    title: "A2 Milk",
    text: "Fresh milk from our indigenous desi cows at the Kasumbhi gaushala.",
  },
  { icon: Sun, title: "Curd", text: "Milk is boiled and naturally set into curd overnight." },
  {
    icon: Droplets,
    title: "Bilona Churning",
    text: "Curd is hand-churned with a wooden bilona to separate makkhan.",
  },
  {
    icon: Flame,
    title: "Slow Heating",
    text: "Makkhan is slow-cooked on a gentle flame into golden, grainy ghee.",
  },
];

export function BilonaProcess() {
  return (
    <section className="bg-jute py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="The Vedic Bilona Method"
          title="Four patient steps. No shortcuts."
          description="Most commercial ghee is made from cream. Ours is made from curd — the traditional way that preserves nutrients and that unmistakable aroma."
        />
        <ol className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div
            className="border-ghee-500/50 absolute top-8 right-[12%] left-[12%] hidden border-t border-dashed lg:block"
            aria-hidden
          />
          {bilonaSteps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative text-center">
              <span className="border-ghee-500 bg-cream-50 text-earth-700 relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-sm">
                <Icon className="h-7 w-7" strokeWidth={1.5} />
                <span className="bg-leaf-600 absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-5 text-xl font-semibold">{title}</h3>
              <p className="text-earth-600 mx-auto mt-2 max-w-60 text-sm leading-6">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <ButtonLink href="/shop?category=a2-desi-ghee" variant="primary">
            Shop A2 Bilona Ghee <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function CraftStory() {
  return (
    <section className="container-page py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="relative">
          <div className="bg-cream-200 relative aspect-[11/10] overflow-hidden rounded-[2rem]">
            <SmartImage
              src="/images/products/sambrani-cups-front.jpg"
              alt="Gauveda Sambrani Cups"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="bg-leaf-600 absolute -right-4 -bottom-6 max-w-56 rounded-2xl p-5 text-white shadow-xl sm:-right-8">
            <Leaf className="mb-2 h-6 w-6" />
            <p className="text-sm leading-6">
              Every piece supports local rural employment in Haryana.
            </p>
          </div>
        </div>
        <div>
          <SectionHeading
            align="left"
            eyebrow="Sun-Dried & Sacredly Crafted"
            title="Shaped by hand. Dried by the sun. Returned to the earth."
          />
          <p className="text-earth-600 mt-6 text-base leading-7">
            Every Gauveda craft — from our sambrani cups to our panchgavya diyas — is handmade using
            natural ingredients and sun-dried the traditional way. This sustainable process respects
            nature while generating local rural employment in Haryana.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              "Pure desi cow dung & guggul",
              "100% charcoal-free",
              "Natural herbs & resins",
              "Eco-friendly & biodegradable",
            ].map((item) => (
              <li key={item} className="text-earth-800 flex items-center gap-3 text-sm font-medium">
                <span className="bg-ghee-300/50 text-earth-800 flex h-7 w-7 items-center justify-center rounded-full">
                  <Leaf className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/shop?category=panchagavya-crafts" variant="secondary">
              Explore Sacred Crafts
            </ButtonLink>
            <ButtonLink href="/our-story" variant="outline">
              Our Story
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

type TestimonialData = {
  id: string;
  name: string;
  location: string | null;
  quote: string;
  rating: number;
};

export function Testimonials({ items }: { items: TestimonialData[] }) {
  if (items.length === 0) return null;
  return (
    <section className="bg-earth-800 text-cream-100 py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-ghee-300 mb-3 text-xs font-semibold tracking-[0.22em] uppercase">
            From our families
          </p>
          <h2 className="text-cream-50 text-3xl font-semibold sm:text-4xl">
            Loved in homes across India
          </h2>
        </div>
        <div
          className={cn(
            "mt-12 grid gap-6",
            items.length === 1 ? "mx-auto max-w-2xl" : "md:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {items.map((t) => (
            <figure
              key={t.id}
              className="bg-cream-50/5 border-cream-50/10 rounded-[var(--radius-card)] border p-8"
            >
              <Quote className="text-ghee-400 h-8 w-8" />
              <div className="mt-4 flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-4 w-4",
                      i < t.rating ? "fill-ghee-400 text-ghee-400" : "text-cream-50/20",
                    )}
                  />
                ))}
              </div>
              <blockquote className="font-display text-cream-50 mt-4 text-lg leading-8 italic">
                “{t.quote}”
              </blockquote>
              <figcaption className="text-cream-300 mt-6 text-sm">
                — {t.name}
                {t.location && `, ${t.location}`}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const guarantees = [
  { icon: ShieldCheck, title: "100% Organic & Chemical Free" },
  { icon: Wind, title: "Zero Synthetic Charcoal" },
  { icon: HandHeart, title: "Direct From Bhiwani Gaushalas" },
  { icon: Sprout, title: "Biodegradable Eco-Packaging" },
];

export function QualityPromise() {
  return (
    <section className="container-page py-20">
      <div className="bg-leaf-50 border-leaf-100 grid gap-8 rounded-[2rem] border p-8 sm:p-12 lg:grid-cols-[1.2fr_2fr] lg:items-center">
        <div>
          <p className="text-leaf-600 mb-3 text-xs font-semibold tracking-[0.22em] uppercase">
            The Gauveda Promise
          </p>
          <h2 className="text-3xl font-semibold">Purity you can trust, from gaushala to home.</h2>
        </div>
        <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {guarantees.map(({ icon: Icon, title }) => (
            <li key={title} className="text-center">
              <span className="text-leaf-600 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
                <Icon className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <p className="text-earth-800 mt-3 text-sm font-semibold">{title}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function BulkOrderBand({ phone }: { phone: string }) {
  return (
    <section className="container-page">
      <div className="bg-earth-900 relative overflow-hidden rounded-[2rem] px-8 py-12 sm:px-14">
        <div
          className="bg-ghee-500/20 absolute -top-20 -right-20 h-72 w-72 rounded-full blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-cream-50 text-3xl font-semibold">
              Bulk, temple & corporate orders
            </h2>
            <p className="text-cream-200 mt-2 max-w-xl">
              Diwali gifting, temple supplies or retail partnerships — talk to us directly for
              special pricing. Call {phone}.
            </p>
          </div>
          <ButtonLink href="/contact?type=bulk" variant="gold" size="lg" className="shrink-0">
            Send a bulk enquiry
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
