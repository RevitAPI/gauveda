import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-earth-800/5 text-earth-700",
  green: "bg-leaf-50 text-leaf-700",
  gold: "bg-ghee-300/40 text-earth-800",
  red: "bg-kumkum-500/10 text-kumkum-600",
  dark: "bg-earth-800 text-cream-50",
} as const;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
