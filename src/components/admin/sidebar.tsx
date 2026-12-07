"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ExternalLink,
  FileText,
  FolderTree,
  GalleryHorizontalEnd,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  MessageSquareText,
  Package,
  Settings,
  ShoppingCart,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminLogoutAction } from "@/server/actions/admin/auth";

const groups = [
  {
    label: "Overview",
    links: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Sales",
    links: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
      { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
    ],
  },
  {
    label: "Catalog",
    links: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
    ],
  },
  {
    label: "Customers",
    links: [
      { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquareText },
      { href: "/admin/customers", label: "Customers", icon: Users },
    ],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/banners", label: "Home banners", icon: GalleryHorizontalEnd },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { href: "/admin/pages", label: "Pages", icon: FileText },
    ],
  },
  {
    label: "Store",
    links: [{ href: "/admin/settings", label: "Settings", icon: Settings }],
  },
];

export function AdminSidebar({
  adminName,
  newEnquiries,
  newOrders,
}: {
  adminName: string;
  newEnquiries: number;
  newOrders: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const badges: Record<string, number> = {
    "/admin/orders": newOrders,
    "/admin/enquiries": newEnquiries,
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-5">
        <span className="bg-cream-50 flex h-10 w-10 items-center justify-center rounded-full p-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static brand mark */}
          <img src="/images/logo-emblem.png" alt="" className="h-auto w-full" />
        </span>
        <span className="font-display text-cream-50 text-xl font-semibold">Gauveda</span>
        <span className="bg-ghee-500 text-earth-900 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase">
          Admin
        </span>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Admin">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="text-cream-300/50 mb-1.5 px-3 text-[11px] font-semibold tracking-wider uppercase">
              {g.label}
            </p>
            {g.links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(href)
                    ? "bg-cream-50/10 text-cream-50"
                    : "text-cream-200/80 hover:bg-cream-50/5 hover:text-cream-50",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
                {badges[href] ? (
                  <span className="bg-ghee-500 text-earth-900 ml-auto rounded-full px-2 text-xs font-bold">
                    {badges[href]}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-cream-50/10 space-y-1 border-t p-3">
        <Link
          href="/"
          target="_blank"
          className="text-cream-200/80 hover:bg-cream-50/5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm"
        >
          <ExternalLink className="h-4 w-4" /> View store
        </Link>
        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="text-cream-200/80 hover:bg-cream-50/5 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm"
          >
            <LogOut className="h-4 w-4" /> Logout
            <span className="text-cream-300/50 ml-auto max-w-24 truncate text-xs">{adminName}</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="bg-earth-900 sticky top-0 z-30 flex h-14 items-center gap-3 px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="text-cream-50"
        >
          <Menu className="h-6 w-6" />
        </button>
        <span className="font-display text-cream-50 text-lg font-semibold">Gauveda Admin</span>
      </div>
      <aside className="bg-earth-900 fixed inset-y-0 left-0 hidden w-64 lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <aside className="bg-earth-900 absolute inset-y-0 left-0 w-72">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-cream-50 absolute top-4 right-4"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
