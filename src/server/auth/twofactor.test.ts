import { describe, expect, it, vi } from "vitest";
import { createTwoFactorClient, SmsDeliveryError, toTwoFactorPhone } from "./twofactor";

const API_KEY = "test-key-1234";

function mockFetch(status: number, body: unknown) {
  return vi.fn(
    async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }),
  ) as unknown as typeof fetch & ReturnType<typeof vi.fn>;
}

describe("toTwoFactorPhone", () => {
  it("strips the 91 country code", () => {
    expect(toTwoFactorPhone("919812345678")).toBe("9812345678");
  });
  it("accepts a 10-digit number", () => {
    expect(toTwoFactorPhone("9812345678")).toBe("9812345678");
  });
  it("rejects non-Indian-mobile numbers", () => {
    expect(() => toTwoFactorPhone("911234567890")).toThrow(SmsDeliveryError);
  });
});

describe("sendOtp", () => {
  it("calls the Manual Generation endpoint with phone, otp and template", async () => {
    const fetchImpl = mockFetch(200, { Status: "Success", Details: "sess-1" });
    const client = createTwoFactorClient({ apiKey: API_KEY, template: "GauvedaOTP", fetchImpl });

    await expect(client.sendOtp("919812345678", "482913")).resolves.toEqual({
      sessionId: "sess-1",
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(fetchImpl.mock.calls[0]![0]).toBe(
      `https://2factor.in/API/V1/${API_KEY}/SMS/9812345678/482913/GauvedaOTP`,
    );
  });

  it("omits the template segment when none is configured", async () => {
    const fetchImpl = mockFetch(200, { Status: "Success", Details: "sess-2" });
    const client = createTwoFactorClient({ apiKey: API_KEY, fetchImpl });
    await client.sendOtp("9812345678", "123456");
    expect(fetchImpl.mock.calls[0]![0]).toBe(
      `https://2factor.in/API/V1/${API_KEY}/SMS/9812345678/123456`,
    );
  });

  it("maps an invalid API key to a generic error without leaking the key", async () => {
    const client = createTwoFactorClient({
      apiKey: API_KEY,
      fetchImpl: mockFetch(400, { Status: "Error", Details: "Invalid API Key" }),
    });
    const err = await client.sendOtp("9812345678", "123456").catch((e) => e);
    expect(err).toBeInstanceOf(SmsDeliveryError);
    expect(err.message).toMatch(/couldn't send the OTP/);
    expect(err.detail).toBe("2factor: Invalid API Key");
    expect(`${err.message} ${err.detail}`).not.toContain(API_KEY);
  });

  it("maps phone errors to a user-actionable message", async () => {
    const client = createTwoFactorClient({
      apiKey: API_KEY,
      fetchImpl: mockFetch(400, {
        Status: "Error",
        Details: "Invalid Phone Number - Length Mismatch(Expected: 10)",
      }),
    });
    await expect(client.sendOtp("9812345678", "123456")).rejects.toThrow(/valid 10-digit mobile/);
  });

  it("treats a non-JSON response as a failure", async () => {
    const client = createTwoFactorClient({ apiKey: API_KEY, fetchImpl: mockFetch(502, "<html>") });
    const err = await client.sendOtp("9812345678", "123456").catch((e) => e);
    expect(err.detail).toBe("2factor: HTTP 502");
  });

  it("treats a 200 with Status=Error as a failure", async () => {
    const client = createTwoFactorClient({
      apiKey: API_KEY,
      fetchImpl: mockFetch(200, { Status: "Error", Details: "Insufficient balance" }),
    });
    await expect(client.sendOtp("9812345678", "123456")).rejects.toBeInstanceOf(SmsDeliveryError);
  });

  it("reports network failures without the URL", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError(`fetch failed for https://2factor.in/API/V1/${API_KEY}/SMS/...`);
    }) as unknown as typeof fetch;
    const client = createTwoFactorClient({ apiKey: API_KEY, fetchImpl });
    const err = await client.sendOtp("9812345678", "123456").catch((e) => e);
    expect(err.detail).toBe("2factor network error");
    expect(`${err.message} ${err.detail}`).not.toContain(API_KEY);
  });

  it("refuses OTPs outside 4–6 digits before calling the API", async () => {
    const fetchImpl = mockFetch(200, { Status: "Success", Details: "x" });
    const client = createTwoFactorClient({ apiKey: API_KEY, fetchImpl });
    await expect(client.sendOtp("9812345678", "12")).rejects.toBeInstanceOf(SmsDeliveryError);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe("getSmsBalance", () => {
  it("reads the remaining credits", async () => {
    const fetchImpl = mockFetch(200, { Status: "Success", Details: "2198" });
    const client = createTwoFactorClient({ apiKey: API_KEY, fetchImpl });
    await expect(client.getSmsBalance()).resolves.toBe(2198);
    expect(fetchImpl.mock.calls[0]![0]).toBe(`https://2factor.in/API/V1/${API_KEY}/BAL/SMS`);
  });

  it("fails cleanly on an error response without leaking the key", async () => {
    const client = createTwoFactorClient({
      apiKey: API_KEY,
      fetchImpl: mockFetch(400, { Status: "Error", Details: "Invalid API Key" }),
    });
    const err = await client.getSmsBalance().catch((e) => e);
    expect(err).toBeInstanceOf(SmsDeliveryError);
    expect(err.detail).toBe("2factor balance: Invalid API Key");
    expect(`${err.message} ${err.detail}`).not.toContain(API_KEY);
  });

  it("rejects a non-numeric balance", async () => {
    const client = createTwoFactorClient({
      apiKey: API_KEY,
      fetchImpl: mockFetch(200, { Status: "Success", Details: "n/a" }),
    });
    await expect(client.getSmsBalance()).rejects.toBeInstanceOf(SmsDeliveryError);
  });
});
