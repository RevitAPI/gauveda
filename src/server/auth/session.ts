import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { secureCookies } from "@/lib/env";
import { db } from "@/server/db";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_HOURS,
  CUSTOMER_COOKIE,
  CUSTOMER_SESSION_DAYS,
  signSession,
  verifySession,
} from "./token";

type SessionKind = "customer" | "admin";

const config = {
  customer: { cookie: CUSTOMER_COOKIE, maxAge: CUSTOMER_SESSION_DAYS * 24 * 60 * 60 },
  admin: { cookie: ADMIN_COOKIE, maxAge: ADMIN_SESSION_HOURS * 60 * 60 },
} as const;

export async function createSession(kind: SessionKind, userId: string) {
  const { cookie, maxAge } = config[kind];
  const token = await signSession(
    { sub: userId, role: kind === "admin" ? "ADMIN" : "CUSTOMER" },
    maxAge,
  );
  const store = await cookies();
  store.set(cookie, token, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function destroySession(kind: SessionKind) {
  const store = await cookies();
  store.delete(config[kind].cookie);
}

const userSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
} as const;

/** Logged-in customer (or null). Memoised per request. */
export const getCurrentUser = cache(async () => {
  const store = await cookies();
  const session = await verifySession(store.get(CUSTOMER_COOKIE)?.value);
  if (!session) return null;
  return db.user.findFirst({ where: { id: session.sub, isActive: true }, select: userSelect });
});

/** Logged-in admin (or null). Role is re-checked against the database on every request. */
export const getCurrentAdmin = cache(async () => {
  const store = await cookies();
  const session = await verifySession(store.get(ADMIN_COOKIE)?.value);
  if (!session || session.role !== "ADMIN") return null;
  return db.user.findFirst({
    where: { id: session.sub, isActive: true, role: "ADMIN" },
    select: userSelect,
  });
});

export async function requireUser(returnTo = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
