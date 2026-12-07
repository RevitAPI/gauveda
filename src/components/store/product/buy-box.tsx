"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Loader2, Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import { buttonClasses, Button } from "@/components/ui/button";
import { addToCartAction } from "@/server/actions/cart";

const MAX_QTY = 20;

export function QuantityStepper({
  value,
  max,
  onChange,
  disabled,
  size = "md",
}: {
  value: number;
  max: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const h = size === "sm" ? "h-9" : "h-12";
  return (
    <div
      className={`border-earth-800/20 inline-flex ${h} items-center rounded-full border bg-white`}
      role="group"
      aria-label="Quantity"
    >
      <button
        type="button"
        className="text-earth-700 hover:bg-earth-800/5 flex h-full w-10 items-center justify-center rounded-l-full disabled:opacity-40"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= 1}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="text-earth-900 w-8 text-center text-sm font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="text-earth-700 hover:bg-earth-800/5 flex h-full w-10 items-center justify-center rounded-r-full disabled:opacity-40"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function BuyBox({
  variantId,
  stock,
  loginHref,
  needsLogin,
}: {
  variantId: string | undefined;
  stock: number;
  loginHref: string;
  /** Prices are hidden from guests, so they must log in before buying */
  needsLogin: boolean;
}) {
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<"cart" | "buy" | null>(null);
  const router = useRouter();
  const max = Math.max(1, Math.min(stock, MAX_QTY));
  const outOfStock = stock <= 0 || !variantId;

  if (needsLogin) {
    return (
      <Link href={loginHref} className={buttonClasses({ size: "lg", className: "w-full" })}>
        Login to buy
      </Link>
    );
  }

  function add(buyNow: boolean) {
    if (!variantId) return;
    setMessage(null);
    setPendingAction(buyNow ? "buy" : "cart");
    startTransition(async () => {
      const res = await addToCartAction(variantId, Math.min(qty, max));
      if (res.ok && buyNow) {
        router.push("/checkout");
        return;
      }
      setMessage(
        res.ok ? { ok: true, text: "Added to your cart." } : { ok: false, text: res.error },
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <QuantityStepper
          value={qty}
          max={max}
          onChange={(v) => setQty(Math.max(1, Math.min(v, max)))}
          disabled={outOfStock || pending}
        />
        <Button
          size="lg"
          variant="primary"
          className="flex-1 text-sm"
          disabled={outOfStock || pending}
          onClick={() => add(false)}
        >
          {pending && pendingAction === "cart" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingBag className="h-4 w-4" />
          )}
          Add to cart
        </Button>
      </div>
      <Button
        size="lg"
        variant="gold"
        className="w-full text-sm"
        disabled={outOfStock || pending}
        onClick={() => add(true)}
      >
        {pending && pendingAction === "buy" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Zap className="h-4 w-4" />
        )}
        Buy now
      </Button>
      {message && (
        <p
          role="status"
          className={
            message.ok ? "text-leaf-700 flex items-center gap-2 text-sm" : "text-kumkum-600 text-sm"
          }
        >
          {message.ok && <Check className="h-4 w-4" />}
          {message.text}
          {message.ok && (
            <Link href="/cart" className="font-semibold underline underline-offset-2">
              View cart
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
