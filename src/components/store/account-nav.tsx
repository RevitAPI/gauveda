"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LogOut, MapPin, MessageSquareText, Package, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/server/actions/auth";

const links = [
  { href: "/account/orders", label: "My orders", icon: Package },
  { href: "/account", label: "Profile", icon: UserRound },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/enquiries", label: "My enquiries", icon: MessageSquareText },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav
      className="-mx-4 flex scrollbar-none gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0"
      aria-label="Account"
    >
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
            href === "/account"
              ? pathname === href
              : pathname.startsWith(href)
                ? "bg-earth-800 text-cream-50"
                : "text-earth-700 hover:bg-earth-800/5",
          )}
        >
          <Icon className="h-4 w-4" /> {label}
        </Link>
      ))}
      <form action={logoutAction} className="shrink-0">
        <button
          type="submit"
          className="text-kumkum-600 hover:bg-kumkum-500/5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </form>
    </nav>
  );
}
