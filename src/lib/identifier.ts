/**
 * Login identifiers: customers log in with either an Indian mobile number or an email.
 * Phones are normalised to "91XXXXXXXXXX", emails to lowercase.
 */
export type Identifier = { kind: "phone"; value: string } | { kind: "email"; value: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseIdentifier(raw: string): Identifier | null {
  const input = raw.trim();
  if (!input) return null;

  if (input.includes("@")) {
    const email = input.toLowerCase();
    return EMAIL_RE.test(email) ? { kind: "email", value: email } : null;
  }

  let digits = input.replace(/[\s\-()+]/g, "");
  if (!/^\d+$/.test(digits)) return null;
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return { kind: "phone", value: `91${digits}` };
}

export function displayIdentifier(id: Identifier): string {
  if (id.kind === "email") return id.value;
  const local = id.value.slice(2);
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
}

export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "";
  return displayIdentifier({ kind: "phone", value: phone });
}
