import type { OrderStatus } from "@prisma/client";
import { Check, X } from "lucide-react";
import { FULFILMENT_STEPS, ORDER_STATUS_LABEL } from "@/lib/orders";
import { cn, formatDateTime } from "@/lib/utils";

type HistoryEntry = { status: OrderStatus; createdAt: Date };

/** Progress tracker: placed → … → delivered (or the cancellation point). */
export function OrderProgress({
  status,
  history,
}: {
  status: OrderStatus;
  history: HistoryEntry[];
}) {
  const reachedAt = new Map<OrderStatus, Date>();
  for (const h of history) if (!reachedAt.has(h.status)) reachedAt.set(h.status, h.createdAt);

  if (status === "CANCELLED") {
    const at = reachedAt.get("CANCELLED");
    return (
      <div className="bg-kumkum-500/5 border-kumkum-500/20 flex items-center gap-3 rounded-xl border p-4">
        <span className="bg-kumkum-500 flex h-8 w-8 items-center justify-center rounded-full text-white">
          <X className="h-4 w-4" />
        </span>
        <div>
          <p className="text-kumkum-600 font-semibold">Order cancelled</p>
          {at && <p className="text-earth-500 text-xs">{formatDateTime(at)}</p>}
        </div>
      </div>
    );
  }

  const currentIndex = FULFILMENT_STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-3 gap-y-6 sm:grid-cols-6">
      {FULFILMENT_STEPS.map((step, i) => {
        const done = i <= currentIndex;
        const at = reachedAt.get(step);
        return (
          <li key={step} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span
                className={cn(
                  "absolute top-4 right-1/2 left-[-50%] hidden h-0.5 sm:block",
                  done ? "bg-leaf-600" : "bg-earth-800/10",
                )}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2",
                done
                  ? "border-leaf-600 bg-leaf-600 text-white"
                  : "border-earth-800/20 text-earth-400 bg-white",
              )}
            >
              {done ? <Check className="h-4 w-4" /> : <span className="text-xs">{i + 1}</span>}
            </span>
            <span
              className={cn("mt-2 text-xs font-medium", done ? "text-earth-900" : "text-earth-400")}
            >
              {ORDER_STATUS_LABEL[step]}
            </span>
            {at && <span className="text-earth-500 text-[11px]">{formatDateTime(at)}</span>}
          </li>
        );
      })}
    </ol>
  );
}
