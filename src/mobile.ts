import { fail, ok, type ValidationResult } from "./result.js";

export type MobileError = "EMPTY" | "FORMAT" | "LEADING_DIGIT";

/**
 * Validates an Indian mobile number. Accepts an optional +91, 91 or 0 prefix and
 * space/hyphen separators. The normalized value is the bare 10-digit number.
 */
export function validateIndianMobile(input: string): ValidationResult<MobileError> {
  let value = (input ?? "").replace(/[\s()-]/g, "");
  if (!value) return fail("EMPTY");
  if (value.startsWith("+91")) value = value.slice(3);
  else if (value.length === 12 && value.startsWith("91")) value = value.slice(2);
  else if (value.length === 11 && value.startsWith("0")) value = value.slice(1);
  if (!/^\d{10}$/.test(value)) return fail("FORMAT");
  // Mobile numbering in India starts with 6, 7, 8 or 9.
  if (!/^[6-9]/.test(value)) return fail("LEADING_DIGIT");
  return ok(value);
}

export const isValidIndianMobile = (input: string): boolean => validateIndianMobile(input).valid;

/** E.164 form ("+91XXXXXXXXXX") of a valid number, or undefined. */
export function toE164(input: string): string | undefined {
  const r = validateIndianMobile(input);
  return r.valid ? `+91${r.value}` : undefined;
}
