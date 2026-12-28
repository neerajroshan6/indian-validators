import { fail, ok, type ValidationResult } from "./result.js";

export type IfscError = "EMPTY" | "FORMAT";

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Validates IFSC format: 4-letter bank code, '0', 6-character branch code. Does not check the RBI branch list. */
export function validateIFSC(input: string): ValidationResult<IfscError> {
  const value = (input ?? "").trim().toUpperCase();
  if (!value) return fail("EMPTY");
  if (!IFSC_RE.test(value)) return fail("FORMAT");
  return ok(value);
}

export const isValidIFSC = (input: string): boolean => validateIFSC(input).valid;

/** Bank code (first 4 characters) of a valid IFSC, or undefined. */
export function ifscBankCode(input: string): string | undefined {
  const r = validateIFSC(input);
  return r.valid ? r.value.slice(0, 4) : undefined;
}
