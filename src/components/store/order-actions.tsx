"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cancelMyOrderAction, reorderAction } from "@/server/actions/orders";

export function CancelOrderButton({ orderNumber }: { orderNumber: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (!confirming) {
    return (
      <Button variant="outline" size="sm" onClick={() => setConfirming(true)}>
        <XCircle className="h-4 w-4" /> Cancel order
      </Button>
    );
  }
  return (
    <div className="border-kumkum-500/30 bg-kumkum-500/5 rounded-xl border p-4">
      <p className="text-earth-900 text-sm font-medium">Cancel this order?</p>
      <p className="text-earth-600 mt-1 text-xs">This cannot be undone.</p>
      <div className="mt-3 flex gap-2">
        <Button
          variant="danger"
          size="sm"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await cancelMyOrderAction(orderNumber);
              if (res.error) setError(res.error);
              setConfirming(false);
              router.refresh();
            })
          }
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Yes, cancel
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
          Keep order
        </Button>
      </div>
      {error && <p className="text-kumkum-600 mt-2 text-xs">{error}</p>}
    </div>
  );
}

export function ReorderButton({ orderNumber }: { orderNumber: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(() => reorderAction(orderNumber))}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
      Buy again
    </Button>
  );
}
