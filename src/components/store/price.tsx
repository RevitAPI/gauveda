import Link from "next/link";
import { Lock } from "lucide-react";
import { cn, discountPercent, formatPrice } from "@/lib/utils";

type PriceProps = {
  pricePaise: number | null;
  mrpPaise?: number | null;
  /** Hide the price (admin setting "show prices to guests" is off and visitor is logged out). */
  hidden?: boolean;
  loginHref?: string;
  size?: "sm" | "lg";
  prefix?: string;
  className?: string;
};

export function Price({
  pricePaise,
  mrpPaise,
  hidden,
  loginHref = "/login",
  size = "sm",
  prefix,
  className,
}: PriceProps) {
  if (hidden) {
    return (
      <Link
        href={loginHref}
        className={cn(
          "text-leaf-600 inline-flex items-center gap-1.5 text-sm font-medium hover:underline",
          className,
        )}
      >
        <Lock className="h-3.5 w-3.5" /> Login to see price
      </Link>
    );
  }
  if (pricePaise === null) return <span className="text-earth-500 text-sm">Coming soon</span>;

  const off = discountPercent(pricePaise, mrpPaise);
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      {prefix && <span className="text-earth-500 text-xs">{prefix}</span>}
      <span
        className={cn(
          "text-earth-900 font-semibold",
          size === "lg" ? "font-display text-3xl" : "text-base",
        )}
      >
        {formatPrice(pricePaise)}
      </span>
      {off !== null && mrpPaise && (
        <>
          <span
            className={cn("text-earth-400 line-through", size === "lg" ? "text-base" : "text-sm")}
          >
            {formatPrice(mrpPaise)}
          </span>
          <span
            className={cn("text-leaf-600 font-semibold", size === "lg" ? "text-sm" : "text-xs")}
          >
            {off}% off
          </span>
        </>
      )}
    </div>
  );
}
