import "server-only";
import { headers } from "next/headers";

/**
 * Client IP as seen by nginx. nginx overwrites X-Real-IP with the connecting address
 * (deploy/nginx/gauveda-proxy.inc), so — unlike X-Forwarded-For — clients cannot spoof it.
 * Returns null when not behind the proxy (local development).
 */
export async function getClientIp(): Promise<string | null> {
  const ip = (await headers()).get("x-real-ip")?.trim();
  return ip && ip.length <= 45 ? ip : null;
}
