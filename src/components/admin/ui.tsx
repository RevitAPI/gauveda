import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, Plus } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  backHref,
  action,
}: {
  title: string;
  description?: string;
  backHref?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {backHref && (
          <Link
            href={backHref}
            className="text-earth-500 hover:text-earth-800 mb-2 inline-flex items-center gap-1 text-sm"
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </Link>
        )}
        <h1 className="font-sans text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-earth-500 mt-1 text-sm">{description}</p>}
      </div>
      {action && (
        <Link href={action.href} className={buttonClasses({ size: "sm" })}>
          <Plus className="h-4 w-4" /> {action.label}
        </Link>
      )}
    </div>
  );
}

export function Panel({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-earth-800/10 rounded-2xl border bg-white", className)}>
      {title && (
        <header className="border-earth-800/10 border-b px-5 py-4">
          <h2 className="font-sans text-base font-semibold">{title}</h2>
          {description && <p className="text-earth-500 mt-0.5 text-xs">{description}</p>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="border-earth-800/10 overflow-x-auto rounded-2xl border bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        "border-earth-800/10 text-earth-500 border-b px-4 py-3 text-xs font-semibold tracking-wide uppercase",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <td className={cn("border-earth-800/5 border-b px-4 py-3 align-middle", className)}>
      {children}
    </td>
  );
}

export function EmptyState({
  message,
  action,
}: {
  message: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="border-earth-800/15 rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
      <p className="text-earth-600">{message}</p>
      {action && (
        <Link href={action.href} className={buttonClasses({ size: "sm", className: "mt-4" })}>
          <Plus className="h-4 w-4" /> {action.label}
        </Link>
      )}
    </div>
  );
}
