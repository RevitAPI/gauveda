import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import type { Identifier } from "@/lib/identifier";
import { db } from "@/server/db";
import { createTwoFactorClient, SmsDeliveryError } from "./twofactor";

const OTP_TTL_MINUTES = 10;
const MAX_VERIFY_ATTEMPTS = 5;
/** Per mobile/email */
const MAX_REQUESTS_PER_WINDOW = 5;
const REQUEST_WINDOW_MINUTES = 15;
/** Minimum gap between two OTPs to the same mobile/email */
const RESEND_COOLDOWN_SECONDS = 30;
/** Per client IP — SMS costs money, so cap how many numbers one client can trigger */
const MAX_REQUESTS_PER_IP_PER_HOUR = 10;

/**
 * How OTPs reach the customer. Codes are always generated and verified by us (stored as an
 * HMAC, with expiry and attempt limits); a provider only delivers them.
 */
interface OtpProvider {
  /** Which login identifiers this provider can deliver to */
  channels: ReadonlyArray<Identifier["kind"]>;
  /** Number of digits in the codes this provider sends */
  codeLength: number;
  generateCode(): string;
  deliver(identifier: Identifier, code: string): Promise<void>;
  /** Remaining paid credits, when the provider charges per message */
  getBalance?(): Promise<number>;
}

function randomCode(digits: number) {
  return randomInt(0, 10 ** digits)
    .toString()
    .padStart(digits, "0");
}

/** The approved 2Factor DLT template ("XXXX is your OTP…") carries a 4-digit code. */
const TWOFACTOR_CODE_LENGTH = 4;

/** Development / testing: nothing is sent, every login uses STATIC_OTP. */
const staticProvider: OtpProvider = {
  channels: ["phone", "email"],
  codeLength: env.STATIC_OTP.length,
  generateCode: () => env.STATIC_OTP,
  deliver: async () => {},
};

/** Production: SMS via 2Factor.in (mobile numbers only). */
function twoFactorProvider(): OtpProvider {
  const client = createTwoFactorClient({
    apiKey: env.TWOFACTOR_API_KEY!,
    template: env.TWOFACTOR_OTP_TEMPLATE,
  });
  return {
    channels: ["phone"],
    codeLength: TWOFACTOR_CODE_LENGTH,
    generateCode: () => randomCode(TWOFACTOR_CODE_LENGTH),
    deliver: async (identifier, code) => {
      await client.sendOtp(identifier.value, code);
    },
    getBalance: client.getSmsBalance,
  };
}

let provider: OtpProvider | undefined;
function getProvider(): OtpProvider {
  provider ??= env.OTP_PROVIDER === "2factor" ? twoFactorProvider() : staticProvider;
  return provider;
}

/** Login options for the UI. */
export function otpLoginOptions() {
  return {
    allowEmail: getProvider().channels.includes("email"),
    codeLength: getProvider().codeLength,
    isTestMode: env.OTP_PROVIDER === "static",
  };
}

const SMS_BALANCE_CACHE_MS = 5 * 60_000;
let balanceCache: { credits: number; at: number } | undefined;

export type SmsCredits =
  { mode: "test" } | { mode: "sms"; credits: number | null; checkedAt: Date | null };

/** SMS credits left with the OTP provider (cached for 5 minutes; null if unavailable). */
export async function getSmsCredits(): Promise<SmsCredits> {
  const p = getProvider();
  if (!p.getBalance) return { mode: "test" };
  if (balanceCache && Date.now() - balanceCache.at < SMS_BALANCE_CACHE_MS) {
    return { mode: "sms", credits: balanceCache.credits, checkedAt: new Date(balanceCache.at) };
  }
  try {
    const credits = await p.getBalance();
    balanceCache = { credits, at: Date.now() };
    return { mode: "sms", credits, checkedAt: new Date(balanceCache.at) };
  } catch (e) {
    if (e instanceof SmsDeliveryError) console.error(`[otp] ${e.detail}`);
    else console.error("[otp] balance check failed");
    return { mode: "sms", credits: null, checkedAt: null };
  }
}

function hashCode(identifier: string, code: string) {
  return createHmac("sha256", env.AUTH_SECRET).update(`${identifier}:${code}`).digest("hex");
}

export type RequestOtpResult = { ok: true } | { ok: false; error: string };

export async function requestOtp(
  identifier: Identifier,
  { ip }: { ip: string | null } = { ip: null },
): Promise<RequestOtpResult> {
  const otpProvider = getProvider();
  if (!otpProvider.channels.includes(identifier.kind)) {
    return { ok: false, error: "Please log in with your 10-digit mobile number." };
  }

  const now = Date.now();
  const latest = await db.otpCode.findFirst({
    where: { identifier: identifier.value },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (latest) {
    const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - (now - latest.createdAt.getTime()) / 1000);
    if (wait > 0) {
      return { ok: false, error: `Please wait ${wait} seconds before requesting another OTP.` };
    }
  }

  const recent = await db.otpCode.count({
    where: {
      identifier: identifier.value,
      createdAt: { gte: new Date(now - REQUEST_WINDOW_MINUTES * 60_000) },
    },
  });
  if (recent >= MAX_REQUESTS_PER_WINDOW) {
    return { ok: false, error: "Too many OTP requests. Please try again in a few minutes." };
  }

  if (ip) {
    const fromIp = await db.otpCode.count({
      where: { requestIp: ip, createdAt: { gte: new Date(now - 60 * 60_000) } },
    });
    if (fromIp >= MAX_REQUESTS_PER_IP_PER_HOUR) {
      return { ok: false, error: "Too many OTP requests. Please try again later." };
    }
  }

  const code = otpProvider.generateCode();
  const [, record] = await db.$transaction([
    // Invalidate any earlier unused codes for this identifier
    db.otpCode.updateMany({
      where: { identifier: identifier.value, consumedAt: null },
      data: { consumedAt: new Date() },
    }),
    db.otpCode.create({
      data: {
        identifier: identifier.value,
        codeHash: hashCode(identifier.value, code),
        requestIp: ip,
        expiresAt: new Date(now + OTP_TTL_MINUTES * 60_000),
      },
    }),
  ]);

  try {
    await otpProvider.deliver(identifier, code);
  } catch (e) {
    // The code never reached the customer: retire it (it still counts towards rate limits).
    await db.otpCode.update({ where: { id: record.id }, data: { consumedAt: new Date() } });
    if (e instanceof SmsDeliveryError) {
      console.error(`[otp] delivery failed: ${e.detail}`);
      return { ok: false, error: e.message };
    }
    throw e;
  }
  return { ok: true };
}

export type VerifyOtpResult = { ok: true } | { ok: false; error: string };

export async function verifyOtp(identifier: Identifier, code: string): Promise<VerifyOtpResult> {
  const record = await db.otpCode.findFirst({
    where: { identifier: identifier.value, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (!record || record.expiresAt < new Date()) {
    return { ok: false, error: "OTP expired. Please request a new one." };
  }
  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    return { ok: false, error: "Too many incorrect attempts. Please request a new OTP." };
  }

  const expected = Buffer.from(record.codeHash, "hex");
  const actual = Buffer.from(hashCode(identifier.value, code), "hex");
  const matches = expected.length === actual.length && timingSafeEqual(expected, actual);

  if (!matches) {
    await db.otpCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
    return { ok: false, error: "Incorrect OTP. Please try again." };
  }

  await db.otpCode.update({ where: { id: record.id }, data: { consumedAt: new Date() } });
  return { ok: true };
}
