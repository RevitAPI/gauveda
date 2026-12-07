import "server-only";
import { cache } from "react";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getSettings } from "./settings";

/** Everything a storefront page needs to know about the current visitor. */
export const getViewer = cache(async () => {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  const wishlist = user
    ? await db.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } })
    : [];
  return {
    user,
    settings,
    hidePrice: !user && !settings.showPricesToGuests,
    wishlistIds: new Set(wishlist.map((w) => w.productId)),
  };
});
