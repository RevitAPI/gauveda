"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import type { ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

/**
 * Two-step destructive action button (click → confirm). Shows server errors inline.
 */
export function ConfirmActionButton({
  action,
  label = "Delete",
  confirmLabel = "Confirm delete",
  className,
}: {
  action: () => Promise<ActionState>;
  label?: string;
  confirmLabel?: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function run() {
    startTransition(async () => {
      const res = await action();
      if (res.error) {
        setError(res.error);
        setArmed(false);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <span className={cn("inline-flex flex-col items-end gap-1", className)}>
      <span className="inline-flex gap-1.5">
        {armed && (
          <button
            type="button"
            onClick={() => setArmed(false)}
            className="text-earth-600 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5 text-xs"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => (armed ? run() : setArmed(true))}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
            armed
              ? "bg-kumkum-500 hover:bg-kumkum-600 text-white"
              : "text-kumkum-600 hover:bg-kumkum-500/10",
          )}
        >
          {pending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" />
          )}
          {armed ? confirmLabel : label}
        </button>
      </span>
      {error && <span className="text-kumkum-600 max-w-60 text-right text-xs">{error}</span>}
    </span>
  );
}
