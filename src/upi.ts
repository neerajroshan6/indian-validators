import { fail, ok, type ValidationResult } from "./result.js";

export type UpiVpaError = "EMPTY" | "FORMAT" | "HANDLE_LENGTH" | "HANDLE_FORMAT";

const VPA_RE = /^([a-z0-9._-]{2,256})@([^@]+)$/;
const HANDLE_RE = /^[a-z][a-z0-9]*$/;

/** Validates a UPI VPA ("name@handle"). Does not confirm the handle belongs to a live PSP. */
export function validateUpiVpa(input: string): ValidationResult<UpiVpaError> {
  const value = (input ?? "").trim().toLowerCase();
  if (!value) return fail("EMPTY");
  const m = VPA_RE.exec(value);
  if (!m) return fail("FORMAT");
  const handle = m[2]!;
  if (handle.length < 2 || handle.length > 64) return fail("HANDLE_LENGTH");
  if (!HANDLE_RE.test(handle)) return fail("HANDLE_FORMAT");
  return ok(value);
}

export const isValidUpiVpa = (input: string): boolean => validateUpiVpa(input).valid;
