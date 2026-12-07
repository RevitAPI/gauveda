"use client";

import { useState } from "react";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

type GalleryImage = { id: string; url: string; alt: string | null };

export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {images.length > 1 && (
        <div
          className="flex scrollbar-none gap-3 overflow-x-auto lg:flex-col"
          role="tablist"
          aria-label="Product images"
        >
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Image ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn(
                "bg-cream-100 relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-colors",
                i === active ? "border-earth-700" : "hover:border-earth-800/20 border-transparent",
              )}
            >
              <SmartImage src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="bg-cream-100 relative aspect-square flex-1 overflow-hidden rounded-[1.75rem]">
        {current ? (
          <SmartImage
            src={current.url}
            alt={current.alt ?? name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="text-earth-400 flex h-full items-center justify-center">No image</div>
        )}
      </div>
    </div>
  );
}
