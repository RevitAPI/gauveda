/**
 * Minimal client for 2Factor.in SMS OTP — "Send OTP (Manual Generation)":
 *
 *   GET https://2factor.in/API/V1/{api_key}/SMS/{phone_number}/{otp_value}/{otp_template_name}
 *   → 200 { "Status": "Success", "Details": "<session id>" }
 *   → 400 { "Status": "Error",   "Details": "Invalid API Key" | "Invalid Phone Number - …" | … }
 *
 * We generate the code ourselves and verify it locally (hashed, with expiry and attempt
 * limits), so neither 2Factor's VERIFY endpoints nor delivery reports are needed.
 *
 * Kept free of framework imports so it can be unit-tested with a mocked fetch.
 * The API key is part of the URL path: never log or surface the URL.
 */

const BASE_URL = "https://2factor.in/API/V1";
const DEFAULT_TIMEOUT_MS = 10_000;

export class SmsDeliveryError extends Error {
  constructor(
    /** Safe, user-facing message */
    message: string,
    /** Provider detail for server logs (never contains the API key) */
    readonly detail: string,
  ) {
    super(message);
    this.name = "SmsDeliveryError";
  }
}

export type TwoFactorConfig = {
  apiKey: string;
  /** OTP template name from the 2Factor dashboard (DLT-approved) */
  template?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

type TwoFactorResponse = { Status?: string; Details?: string };

/** 2Factor expects the 10-digit Indian mobile number (no country code). */
export function toTwoFactorPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(local)) {
    throw new SmsDeliveryError("Enter a valid 10-digit mobile number.", "invalid phone format");
  }
  return local;
}

export function createTwoFactorClient({
  apiKey,
  template,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  fetchImpl = fetch,
}: TwoFactorConfig) {
  /** Send `otp` (4–6 digits) by SMS. Resolves with 2Factor's session id. */
  async function sendOtp(phone: string, otp: string): Promise<{ sessionId: string }> {
    if (!/^\d{4,6}$/.test(otp)) {
      throw new SmsDeliveryError(
        "Could not send the OTP. Please try again.",
        "otp must be 4-6 digits",
      );
    }
    const path = [
      BASE_URL,
      encodeURIComponent(apiKey),
      "SMS",
      toTwoFactorPhone(phone),
      otp,
      ...(template ? [encodeURIComponent(template)] : []),
    ].join("/");

    let res: Response;
    try {
      res = await fetchImpl(path, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
    } catch (e) {
      const reason = e instanceof Error && e.name === "TimeoutError" ? "timeout" : "network error";
      throw new SmsDeliveryError(
        "We couldn't send the OTP right now. Please try again in a minute.",
        `2factor ${reason}`,
      );
    }

    let body: TwoFactorResponse = {};
    try {
      body = (await res.json()) as TwoFactorResponse;
    } catch {
      // non-JSON body (e.g. gateway error page) — handled below
    }

    if (res.ok && body.Status === "Success" && body.Details) {
      return { sessionId: body.Details };
    }

    const details = body.Details ?? `HTTP ${res.status}`;
    if (/phone number/i.test(details)) {
      throw new SmsDeliveryError("Enter a valid 10-digit mobile number.", `2factor: ${details}`);
    }
    throw new SmsDeliveryError(
      "We couldn't send the OTP right now. Please try again in a minute.",
      `2factor: ${details}`,
    );
  }

  /**
   * Remaining SMS credits: GET /API/V1/{api_key}/BAL/SMS → { "Status": "Success", "Details": "2198" }.
   * Read-only — sends nothing and costs nothing.
   */
  async function getSmsBalance(): Promise<number> {
    let res: Response;
    try {
      res = await fetchImpl([BASE_URL, encodeURIComponent(apiKey), "BAL", "SMS"].join("/"), {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
    } catch {
      throw new SmsDeliveryError("SMS balance unavailable.", "2factor balance: network error");
    }
    const body = (await res.json().catch(() => ({}))) as TwoFactorResponse;
    const credits = Number(body.Details);
    if (res.ok && body.Status === "Success" && Number.isFinite(credits)) return credits;
    throw new SmsDeliveryError(
      "SMS balance unavailable.",
      `2factor balance: ${body.Details ?? `HTTP ${res.status}`}`,
    );
  }

  return { sendOtp, getSmsBalance };
}
