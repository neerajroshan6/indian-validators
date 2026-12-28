/** Outcome of a validator: the normalized value on success, a stable error code on failure. */
export type ValidationResult<E extends string> =
  | { valid: true; value: string }
  | { valid: false; error: E };

export const ok = (value: string) => ({ valid: true as const, value });
export const fail = <E extends string>(error: E) => ({ valid: false as const, error });
