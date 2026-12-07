/** Only allow same-site relative redirect targets (prevents open redirects). */
export function safeRedirectPath(target: string | null | undefined, fallback = "/account"): string {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) {
    return fallback;
  }
  return target;
}
