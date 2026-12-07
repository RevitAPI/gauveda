import { NextResponse, type NextRequest } from "next/server";
import { publicUrl } from "@/lib/public-url";
import { ADMIN_COOKIE, CUSTOMER_COOKIE, verifySession } from "@/server/auth/token";

/**
 * Fast, optimistic route guard (JWT signature only). Pages and server actions still
 * re-validate the user against the database via requireUser()/requireAdmin().
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Redirects must use the visitor's host, not the app's internal address (see publicUrl).
  const redirectTo = (path: string) =>
    NextResponse.redirect(publicUrl(path, request.headers, request.url));

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const session = await verifySession(request.cookies.get(ADMIN_COOKIE)?.value);
    if (!session || session.role !== "ADMIN") {
      return redirectTo("/admin/login");
    }
  }

  if (pathname.startsWith("/account")) {
    const session = await verifySession(request.cookies.get(CUSTOMER_COOKIE)?.value);
    if (!session) {
      return redirectTo(`/login?next=${encodeURIComponent(pathname + search)}`);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
