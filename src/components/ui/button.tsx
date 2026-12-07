import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-earth-800 text-cream-50 hover:bg-earth-900 shadow-sm",
  secondary: "bg-leaf-600 text-white hover:bg-leaf-700 shadow-sm",
  gold: "bg-ghee-500 text-earth-900 hover:bg-ghee-400 shadow-sm",
  outline: "border border-earth-800/25 bg-transparent text-earth-800 hover:bg-earth-800/5",
  ghost: "bg-transparent text-earth-800 hover:bg-earth-800/5",
  danger: "bg-kumkum-500 text-white hover:bg-kumkum-600",
  light: "bg-cream-50 text-earth-900 hover:bg-white shadow-sm",
} as const;

const sizes = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
  icon: "h-10 w-10",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

type StyleProps = { variant?: ButtonVariant; size?: ButtonSize; className?: string };

export function buttonClasses({ variant = "primary", size = "md", className }: StyleProps = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors",
    "disabled:pointer-events-none disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}
