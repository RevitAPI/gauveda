import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/login", "/api", "/cart", "/checkout", "/invoice"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
