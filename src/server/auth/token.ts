/**
 * Edge-safe JWT helpers. Imported by middleware (Edge runtime) and by server code,
 * so this module must not import Node-only APIs or `server-only`.
 */
import { SignJWT, jwtVerify } from "jose";

export const CUSTOMER_COOKIE = "gv_session";
export const ADMIN_COOKIE = "gv_admin";

export const CUSTOMER_SESSION_DAYS = 30;
export const ADMIN_SESSION_HOURS = 12;

export type SessionPayload = {
  sub: string;
  role: "CUSTOMER" | "ADMIN";
};

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET is missing or too short");
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload, maxAgeSeconds: number) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSeconds}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string") return null;
    if (payload.role !== "CUSTOMER" && payload.role !== "ADMIN") return null;
    return { sub: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}
