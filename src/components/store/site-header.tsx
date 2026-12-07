import { getCurrentUser } from "@/server/auth/session";
import { getCartCount } from "@/server/cart";
import { getCategories } from "@/server/queries/catalog";
import { HeaderNav } from "./header-nav";

export async function SiteHeader({
  announcement,
  orderingEnabled,
}: {
  announcement: string | null;
  orderingEnabled: boolean;
}) {
  const [categories, user, cartCount] = await Promise.all([
    getCategories(),
    getCurrentUser(),
    orderingEnabled ? getCartCount() : Promise.resolve(0),
  ]);

  const nav = [
    ...categories.map((c) => ({ label: c.name, href: `/shop?category=${c.slug}` })),
    { label: "Our Story", href: "/our-story" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <>
      {announcement && (
        <div className="bg-earth-800 text-cream-100 px-4 py-2 text-center text-xs tracking-wide sm:text-[13px]">
          <span aria-hidden>🌿 </span>
          {announcement}
        </div>
      )}
      <HeaderNav
        nav={nav}
        isLoggedIn={Boolean(user)}
        userName={user?.name ?? null}
        cartCount={cartCount}
        showCart={orderingEnabled}
      />
    </>
  );
}
