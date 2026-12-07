/**
 * Absolute URL for `path` on the host the visitor actually used.
 *
 * Behind nginx, `request.url` inside the app points at the internal address
 * (http://localhost:3000), so redirects must be built from the forwarded headers instead.
 * nginx sets X-Forwarded-Host / X-Forwarded-Proto and turns away unknown hostnames
 * (deploy/nginx), so these headers can be trusted in production. Edge-safe (no Node APIs).
 */
export function publicUrl(path: string, headers: Headers, fallback: string): URL {
  const fallbackUrl = new URL(fallback);
  const host = (headers.get("x-forwarded-host") ?? headers.get("host"))?.split(",")[0]?.trim();
  const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol =
    forwardedProto === "https" || forwardedProto === "http"
      ? `${forwardedProto}:`
      : fallbackUrl.protocol;

  // Build the origin from scratch: changing `host` on an existing URL would keep its port.
  const origin =
    host && /^[a-z0-9.-]+(:\d{1,5})?$/i.test(host) ? `${protocol}//${host}` : fallbackUrl.origin;
  return new URL(path, origin);
}
