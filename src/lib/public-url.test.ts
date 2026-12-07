import { describe, expect, it } from "vitest";
import { publicUrl } from "./public-url";

const INTERNAL = "http://localhost:3000/admin";

describe("publicUrl", () => {
  it("uses the forwarded host and protocol behind nginx", () => {
    const h = new Headers({
      host: "gauvedaenterprises.com",
      "x-forwarded-host": "gauvedaenterprises.com",
      "x-forwarded-proto": "https",
    });
    expect(publicUrl("/admin/login", h, INTERNAL).toString()).toBe(
      "https://gauvedaenterprises.com/admin/login",
    );
  });

  it("keeps the query string of the target path", () => {
    const h = new Headers({
      "x-forwarded-host": "gauvedaenterprises.com",
      "x-forwarded-proto": "https",
    });
    expect(publicUrl("/login?next=%2Faccount", h, INTERNAL).toString()).toBe(
      "https://gauvedaenterprises.com/login?next=%2Faccount",
    );
  });

  it("falls back to the Host header and request URL in local development", () => {
    const h = new Headers({ host: "localhost:3100" });
    expect(publicUrl("/admin/login", h, "http://localhost:3100/admin").toString()).toBe(
      "http://localhost:3100/admin/login",
    );
  });

  it("uses the first value of a comma-separated forwarded header", () => {
    const h = new Headers({
      "x-forwarded-host": "gauvedaenterprises.com, proxy.local",
      "x-forwarded-proto": "https,http",
    });
    expect(publicUrl("/x", h, INTERNAL).origin).toBe("https://gauvedaenterprises.com");
  });

  it("ignores a malformed host instead of building a broken URL", () => {
    const h = new Headers({ "x-forwarded-host": "evil.com/@other", "x-forwarded-proto": "https" });
    expect(publicUrl("/admin/login", h, INTERNAL).toString()).toBe(
      "http://localhost:3000/admin/login",
    );
  });

  it("only accepts http/https as the forwarded protocol", () => {
    const h = new Headers({
      "x-forwarded-host": "gauvedaenterprises.com",
      "x-forwarded-proto": "javascript",
    });
    expect(publicUrl("/x", h, INTERNAL).protocol).toBe("http:");
  });
});
