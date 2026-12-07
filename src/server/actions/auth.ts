"use server";

import { redirect } from "next/navigation";
import { fromZodError, type ActionState } from "@/lib/action-state";
import { parseIdentifier } from "@/lib/identifier";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { identifierInput, otpInput } from "@/lib/validations/storefront";
import { otpLoginOptions, requestOtp, verifyOtp } from "@/server/auth/otp";
import { createSession, destroySession } from "@/server/auth/session";
import { mergeGuestCartInto } from "@/server/cart";
import { db } from "@/server/db";
import { getClientIp } from "@/server/request-ip";

export async function requestOtpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = identifierInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const { allowEmail } = otpLoginOptions();
  const identifier = parseIdentifier(parsed.data.identifier);
  if (!identifier || (identifier.kind === "email" && !allowEmail)) {
    return {
      ok: false,
      fieldErrors: {
        identifier: [
          allowEmail
            ? "Enter a valid 10-digit mobile number or email address"
            : "Enter a valid 10-digit mobile number",
        ],
      },
    };
  }

  const result = await requestOtp(identifier, { ip: await getClientIp() });
  if (!result.ok) return { ok: false, error: result.error };

  return {
    ok: true,
    message:
      identifier.kind === "phone" ? "OTP sent to your mobile number." : "OTP sent to your email.",
  };
}

export async function verifyOtpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = otpInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const identifier = parseIdentifier(parsed.data.identifier);
  if (!identifier) return { ok: false, error: "Invalid mobile number or email." };

  const result = await verifyOtp(identifier, parsed.data.otp);
  if (!result.ok) return { ok: false, fieldErrors: { otp: [result.error] } };

  const where =
    identifier.kind === "phone" ? { phone: identifier.value } : { email: identifier.value };
  const existing = await db.user.findUnique({ where });

  if (existing && !existing.isActive) {
    return { ok: false, error: "This account has been disabled. Please contact support." };
  }
  if (existing?.role === "ADMIN") {
    return { ok: false, error: "Admin accounts must sign in through the admin panel." };
  }

  const user = existing
    ? await db.user.update({ where: { id: existing.id }, data: { lastLoginAt: new Date() } })
    : await db.user.create({ data: { ...where, lastLoginAt: new Date() } });

  await createSession("customer", user.id);
  await mergeGuestCartInto(user.id);
  redirect(safeRedirectPath(parsed.data.next, user.name ? "/account" : "/account?welcome=1"));
}

export async function logoutAction() {
  await destroySession("customer");
  redirect("/");
}
