import { fail, ok, type ValidationResult } from "./result.js";
import { verhoeffValidate } from "./verhoeff.js";

export type AadhaarError = "EMPTY" | "FORMAT" | "LEADING_DIGIT" | "CHECKSUM";

/** Validates structure and Verhoeff checksum. Does not confirm the number is issued. */
export function validateAadhaar(input: string): ValidationResult<AadhaarError> {
  const value = (input ?? "").replace(/[\s-]/g, "");
  if (!value) return fail("EMPTY");
  if (!/^\d{12}$/.test(value)) return fail("FORMAT");
  // UIDAI does not issue numbers starting with 0 or 1.
  if (value[0] === "0" || value[0] === "1") return fail("LEADING_DIGIT");
  if (!verhoeffValidate(value)) return fail("CHECKSUM");
  return ok(value);
}

export const isValidAadhaar = (input: string): boolean => validateAadhaar(input).valid;

/** Masks all but the last 4 digits, e.g. "XXXX XXXX 1234". Input is not validated. */
export function maskAadhaar(input: string, maskChar = "X"): string {
  const digits = (input ?? "").replace(/\D/g, "");
  if (digits.length < 4) return maskChar.repeat(digits.length);
  const masked = maskChar.repeat(digits.length - 4) + digits.slice(-4);
  return masked.replace(/(.{4})(?=.)/g, "$1 ");
}
