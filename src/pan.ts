import { fail, ok, type ValidationResult } from "./result.js";

/** 4th character of a PAN: the holder's entity type. */
export const PAN_ENTITY_TYPES = {
  P: "Individual",
  C: "Company",
  H: "Hindu Undivided Family",
  F: "Firm / LLP",
  A: "Association of Persons",
  T: "Trust",
  B: "Body of Individuals",
  L: "Local Authority",
  J: "Artificial Juridical Person",
  G: "Government",
} as const;

export type PanEntityType = keyof typeof PAN_ENTITY_TYPES;
export type PanError = "EMPTY" | "FORMAT" | "ENTITY_TYPE";

const PAN_RE = /^[A-Z]{5}\d{4}[A-Z]$/;

export function validatePAN(input: string): ValidationResult<PanError> {
  const value = (input ?? "").trim().toUpperCase();
  if (!value) return fail("EMPTY");
  if (!PAN_RE.test(value)) return fail("FORMAT");
  if (!(value[3]! in PAN_ENTITY_TYPES)) return fail("ENTITY_TYPE");
  return ok(value);
}

export const isValidPAN = (input: string): boolean => validatePAN(input).valid;

/** Entity type of a valid PAN, or undefined when the PAN is invalid. */
export function panEntityType(input: string): PanEntityType | undefined {
  const r = validatePAN(input);
  return r.valid ? (r.value[3] as PanEntityType) : undefined;
}
