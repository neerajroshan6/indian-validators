import { fail, ok, type ValidationResult } from "./result.js";
import { validatePAN } from "./pan.js";

export type GstinError = "EMPTY" | "FORMAT" | "STATE_CODE" | "PAN" | "CHECKSUM";

const CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Valid GST state/UT codes: 01-38, 97 (Other Territory), 99 (Centre Jurisdiction). */
export function isValidGstStateCode(code: string): boolean {
  if (!/^\d{2}$/.test(code)) return false;
  const n = Number(code);
  return (n >= 1 && n <= 38) || n === 97 || n === 99;
}

/** Computes the 15th (check) character from the first 14 characters of a GSTIN. */
export function gstinCheckChar(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const v = CHARSET.indexOf(first14[i] ?? "");
    if (v < 0) throw new TypeError("gstinCheckChar expects 14 characters from [0-9A-Z]");
    const product = v * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARSET[(36 - (sum % 36)) % 36]!;
}

/** Validates a regular-taxpayer GSTIN: state code, embedded PAN, 'Z' at position 14 and checksum. */
export function validateGSTIN(input: string): ValidationResult<GstinError> {
  const value = (input ?? "").trim().toUpperCase();
  if (!value) return fail("EMPTY");
  if (!GSTIN_RE.test(value)) return fail("FORMAT");
  if (!isValidGstStateCode(value.slice(0, 2))) return fail("STATE_CODE");
  if (!validatePAN(value.slice(2, 12)).valid) return fail("PAN");
  if (gstinCheckChar(value.slice(0, 14)) !== value[14]) return fail("CHECKSUM");
  return ok(value);
}

export const isValidGSTIN = (input: string): boolean => validateGSTIN(input).valid;
