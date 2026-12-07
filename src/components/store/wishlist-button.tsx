"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { toggleWishlistAction } from "@/server/actions/account";

export function WishlistButton({
  productId,
  initial,
  className,
  withLabel = false,
}: {
  productId: string;
  initial: boolean;
  className?: string;
  withLabel?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [wishlisted, setWishlisted] = useOptimistic(initial);
  const router = useRouter();
  const pathname = usePathname();

  function toggle() {
    startTransition(async () => {
      setWishlisted(!wishlisted);
      const res = await toggleWishlistAction(productId);
      if (!res.ok) router.push(`/login?next=${encodeURIComponent(pathname)}`);
      else router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={wishlisted}
      aria-label={withLabel ? undefined : wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-colors",
        withLabel
          ? "border-earth-800/20 text-earth-800 hover:bg-earth-800/5 h-11 rounded-full border px-5 text-sm font-medium"
          : "bg-cream-50/90 text-earth-700 hover:text-kumkum-500 h-9 w-9 rounded-full shadow-sm backdrop-blur",
        className,
      )}
    >
      <Heart className={cn("h-[18px] w-[18px]", wishlisted && "fill-kumkum-500 text-kumkum-500")} />
      {withLabel && (wishlisted ? "Saved" : "Save to wishlist")}
    </button>
  );
}
