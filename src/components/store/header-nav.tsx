"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

type NavItem = { label: string; href: string };

export function HeaderNav({
  nav,
  isLoggedIn,
  userName,
  cartCount,
  showCart,
}: {
  nav: NavItem[];
  isLoggedIn: boolean;
  userName: string | null;
  cartCount: number;
  showCart: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentHref = searchParams.size ? `${pathname}?${searchParams.toString()}` : pathname;

  // Close overlays on navigation
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [currentHref]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  const isActive = (href: string) => currentHref === href || (href !== "/" && pathname === href);

  return (
    <header className="border-earth-800/10 bg-cream-50/90 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-4 lg:h-20">
        <button
          type="button"
          className="text-earth-800 -ml-2 p-2 lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        <Logo />

        <nav className="ml-8 hidden items-center gap-1 lg:flex" aria-label="Main">
          <Link
            href="/shop"
            className={cn(
              "hover:text-earth-900 rounded-full px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/shop" && !searchParams.size ? "text-earth-900" : "text-earth-600",
            )}
          >
            Shop All
          </Link>
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "hover:text-earth-900 rounded-full px-3 py-2 text-sm font-medium transition-colors",
                isActive(item.href) ? "text-earth-900" : "text-earth-600",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            className="text-earth-700 hover:bg-earth-800/5 rounded-full p-2.5"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            aria-expanded={searchOpen}
          >
            <Search className="h-5 w-5" />
          </button>
          <Link
            href={isLoggedIn ? "/account/wishlist" : "/login?next=/account/wishlist"}
            className="text-earth-700 hover:bg-earth-800/5 hidden rounded-full p-2.5 sm:inline-flex"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            href={isLoggedIn ? "/account" : "/login"}
            className="text-earth-700 hover:bg-earth-800/5 flex items-center gap-2 rounded-full p-2.5 text-sm font-medium"
            aria-label={isLoggedIn ? "My account" : "Login"}
          >
            <User className="h-5 w-5" />
            <span className="hidden max-w-28 truncate md:inline">
              {isLoggedIn ? (userName ?? "Account") : "Login"}
            </span>
          </Link>
          {showCart && (
            <Link
              href="/cart"
              className="text-earth-700 hover:bg-earth-800/5 relative rounded-full p-2.5"
              aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="bg-ghee-500 text-earth-900 absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="border-earth-800/10 bg-cream-50 animate-fade-in border-t">
          <form
            onSubmit={onSearch}
            className="container-page flex items-center gap-3 py-3"
            role="search"
          >
            <Search className="text-earth-400 h-5 w-5 shrink-0" />
            <input
              name="q"
              autoFocus
              placeholder="Search ghee, sambrani cups, diyas…"
              defaultValue={searchParams.get("q") ?? ""}
              className="placeholder:text-earth-400 h-10 flex-1 bg-transparent text-base outline-none"
              aria-label="Search"
            />
            <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search">
              <X className="text-earth-500 h-5 w-5" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="bg-earth-900/40 absolute inset-0"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <div className="bg-cream-50 animate-fade-in absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col shadow-xl">
            <div className="border-earth-800/10 flex h-16 items-center justify-between border-b px-4">
              <Logo />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X className="text-earth-700 h-6 w-6" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-4" aria-label="Mobile">
              {[{ label: "Home", href: "/" }, { label: "Shop All", href: "/shop" }, ...nav].map(
                (item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="border-earth-800/5 text-earth-800 block border-b py-3.5 text-base font-medium"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
            <div className="border-earth-800/10 border-t p-4">
              <Link
                href={isLoggedIn ? "/account" : "/login"}
                className="bg-earth-800 text-cream-50 flex h-11 items-center justify-center rounded-full text-sm font-medium"
              >
                {isLoggedIn ? "My Account" : "Login / Sign up"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
