import { z } from "zod";
import { optionalText, requiredText } from "./fields";

export const identifierInput = z.object({
  identifier: z.string().trim().min(1, "Enter your mobile number or email"),
});

export const otpInput = z.object({
  identifier: z.string().trim().min(1),
  otp: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, "Enter the OTP"),
  next: z.string().optional(),
});

export const profileInput = z.object({
  name: requiredText("Name", 80),
  email: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().toLowerCase().email("Enter a valid email").optional(),
  ),
  phone: optionalText(20),
});

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, ""))
  .pipe(z.string().regex(/^(\+?91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"));

export const enquiryInput = z.object({
  type: z.enum(["PRODUCT", "BULK", "CONTACT"]),
  name: requiredText("Name", 80),
  phone,
  email: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().toLowerCase().email("Enter a valid email").optional(),
  ),
  city: optionalText(80),
  quantity: optionalText(80),
  message: requiredText("Message", 2000),
  productId: optionalText(40),
  variantId: optionalText(40),
  // Honeypot: real users never fill this hidden field
  website: z.string().max(0).optional(),
});

export type EnquiryInput = z.infer<typeof enquiryInput>;
