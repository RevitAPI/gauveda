"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { removeCartItemAction, updateCartItemAction } from "@/server/actions/cart";
import { QuantityStepper } from "./product/buy-box";

export function CartLineControls({
  variantId,
  quantity,
  max,
  unavailable,
}: {
  variantId: string;
  quantity: number;
  max: number;
  unavailable: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function run(fn: () => Promise<unknown>) {
    startTransition(async () => {
      await fn();
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-3">
      {!unavailable && (
        <QuantityStepper
          size="sm"
          value={quantity}
          max={Math.max(1, max)}
          disabled={pending}
          onChange={(v) => run(() => updateCartItemAction(variantId, Math.max(1, v)))}
        />
      )}
      <button
        type="button"
        onClick={() => run(() => removeCartItemAction(variantId))}
        disabled={pending}
        className="text-earth-500 hover:text-kumkum-600 inline-flex items-center gap-1 text-xs font-medium"
      >
        {pending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
        Remove
      </button>
    </div>
  );
}
