import type { ZodError } from "zod";

/** Uniform return shape for server actions consumed via `useActionState`. */
export type ActionState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Optional payload for the client (e.g. id of a created record) */
  data?: Record<string, string>;
};

export const initialActionState: ActionState = {};

/**
 * Convert a ZodError to field errors keyed by top-level field. Errors inside arrays
 * (e.g. product variants) are prefixed with the 1-based row number.
 */
export function fromZodError(
  error: ZodError,
  message = "Please fix the highlighted fields.",
): ActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const [field, index] = issue.path;
    const key = field === undefined ? "_form" : String(field);
    const text = typeof index === "number" ? `Row ${index + 1}: ${issue.message}` : issue.message;
    (fieldErrors[key] ??= []).push(text);
  }
  const formErrors = fieldErrors._form;
  return { ok: false, error: formErrors?.join(" ") ?? message, fieldErrors };
}
