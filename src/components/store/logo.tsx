import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const emblem = { src: "/images/logo-emblem.png", width: 471, height: 331 };
const wordmark = { src: "/images/logo-wordmark.png", width: 580, height: 121 };

/**
 * Brand logo. Default: emblem + wordmark for light backgrounds.
 * `light`: for dark backgrounds — the emblem sits on a cream disc and the name is set in text,
 * because the brown wordmark has too little contrast on dark brown.
 */
export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  if (light) {
    return (
      <Link href="/" className={cn("flex items-center gap-3", className)} aria-label="Gauveda home">
        <span className="bg-cream-50 flex h-14 w-14 items-center justify-center rounded-full p-1.5">
          <Image {...emblem} alt="" className="h-auto w-full" sizes="56px" />
        </span>
        <span className="leading-none">
          <span className="font-display text-cream-50 block text-2xl font-semibold tracking-tight">
            Gauveda
          </span>
          <span className="text-ghee-300 mt-1 block text-[9px] font-medium tracking-[0.2em] uppercase">
            Pure by Nature
          </span>
        </span>
      </Link>
    );
  }

  return (
    <Link href="/" className={cn("flex items-center gap-2", className)} aria-label="Gauveda home">
      <Image {...emblem} alt="" priority sizes="64px" className="h-11 w-auto lg:h-14" />
      <Image {...wordmark} alt="Gauveda" priority sizes="160px" className="h-6 w-auto lg:h-8" />
    </Link>
  );
}

/** Full stacked logo with tagline (login pages, about). */
export function LogoFull({ className }: { className?: string }) {
  return (
    <Image
      src="/images/logo-full.png"
      alt="Gauveda — Pure by Nature • Sacred by Tradition"
      width={587}
      height={494}
      sizes="240px"
      className={cn("h-auto", className)}
    />
  );
}
