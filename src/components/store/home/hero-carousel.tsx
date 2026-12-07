"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  secondaryCtaLabel: string | null;
  secondaryCtaHref: string | null;
};

const AUTOPLAY_MS = 6500;

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [count, paused]);

  if (count === 0) return null;

  return (
    <section
      className="bg-earth-900 relative isolate overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative h-[560px] sm:h-[600px] lg:h-[640px]">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <SmartImage
              src={slide.imageUrl}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className="object-cover"
            />
            <div className="from-earth-900/90 via-earth-900/60 absolute inset-0 bg-gradient-to-r to-transparent" />
            <div className="container-page relative flex h-full items-center">
              <div className="max-w-2xl py-16">
                {slide.eyebrow && (
                  <p className="text-ghee-300 mb-4 text-xs font-semibold tracking-[0.25em] uppercase sm:text-sm">
                    {slide.eyebrow}
                  </p>
                )}
                <h1 className="text-cream-50 text-4xl leading-[1.1] font-semibold text-balance sm:text-5xl lg:text-6xl">
                  {slide.title}
                </h1>
                {slide.subtitle && (
                  <p className="text-cream-200 mt-5 max-w-xl text-base leading-7 sm:text-lg">
                    {slide.subtitle}
                  </p>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  {slide.ctaLabel && slide.ctaHref && (
                    <ButtonLink
                      href={slide.ctaHref}
                      variant="gold"
                      size="lg"
                      tabIndex={i === index ? 0 : -1}
                    >
                      {slide.ctaLabel}
                    </ButtonLink>
                  )}
                  {slide.secondaryCtaLabel && slide.secondaryCtaHref && (
                    <ButtonLink
                      href={slide.secondaryCtaHref}
                      size="lg"
                      tabIndex={i === index ? 0 : -1}
                      className="border-cream-50/40 text-cream-50 hover:bg-cream-50/10 border bg-transparent"
                    >
                      {slide.secondaryCtaLabel}
                    </ButtonLink>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="container-page absolute inset-x-0 bottom-6 flex items-center gap-3">
          <div className="flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "bg-ghee-400 w-8" : "bg-cream-50/40 hover:bg-cream-50/70 w-4",
                )}
              />
            ))}
          </div>
          <div className="ml-auto hidden gap-2 sm:flex">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="border-cream-50/30 text-cream-50 hover:bg-cream-50/10 rounded-full border p-2"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="border-cream-50/30 text-cream-50 hover:bg-cream-50/10 rounded-full border p-2"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
