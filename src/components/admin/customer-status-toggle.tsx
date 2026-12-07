"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { setCustomerActiveAction } from "@/server/actions/admin/customers";

export function CustomerStatusToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setCustomerActiveAction(id, !isActive);
          router.refresh();
        })
      }
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50",
        isActive
          ? "bg-leaf-50 text-leaf-700 hover:bg-kumkum-500/10 hover:text-kumkum-600"
          : "bg-kumkum-500/10 text-kumkum-600 hover:bg-leaf-50 hover:text-leaf-700",
      )}
      title={isActive ? "Click to disable login" : "Click to enable login"}
    >
      {isActive ? "Active" : "Disabled"}
    </button>
  );
}
