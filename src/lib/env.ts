import "server-only";
import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
    NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
    /** "static": no SMS, every login uses STATIC_OTP (development only). "2factor": SMS via 2Factor.in */
    OTP_PROVIDER: z.enum(["static", "2factor"]).default("static"),
    STATIC_OTP: z
      .string()
      .regex(/^\d{6}$/, "STATIC_OTP must be 6 digits")
      .default("123456"),
    /** 2Factor.in API key (required when OTP_PROVIDER=2factor) */
    TWOFACTOR_API_KEY: z.string().trim().min(1).optional(),
    /** DLT-approved OTP template name from the 2Factor dashboard */
    TWOFACTOR_OTP_TEMPLATE: z.string().trim().min(1).optional(),
    UPLOAD_DIR: z.string().default("./storage/uploads"),
    /** Mark cookies HTTPS-only. Defaults to true in production; set "false" while serving plain HTTP. */
    COOKIE_SECURE: z.enum(["true", "false"]).optional(),
  })
  .refine((e) => e.OTP_PROVIDER !== "2factor" || Boolean(e.TWOFACTOR_API_KEY), {
    message: "TWOFACTOR_API_KEY is required when OTP_PROVIDER=2factor",
    path: ["TWOFACTOR_API_KEY"],
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:", parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;

export const secureCookies =
  env.COOKIE_SECURE !== undefined ? env.COOKIE_SECURE === "true" : env.NODE_ENV === "production";
