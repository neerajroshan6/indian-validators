import { z } from "zod";
import { VALIDATORS, resolveMessage, type MessageOption, type ValidatorName } from "./shared.js";

export interface ZodAdapterOptions {
  /** Static message, or a function of the error code (e.g. "CHECKSUM"). */
  message?: MessageOption;
}

// String schema that outputs the normalized value and reports the error code in issue params.
function build(name: ValidatorName, opts: ZodAdapterOptions = {}) {
  return z.string().transform((input, ctx) => {
    const r = VALIDATORS[name].fn(input);
    if (!r.valid) {
      ctx.addIssue({ code: "custom", message: resolveMessage(name, r.error, opts.message), params: { error: r.error } });
      return z.NEVER;
    }
    return r.value;
  });
}

export const zPAN = (opts?: ZodAdapterOptions) => build("pan", opts);
export const zAadhaar = (opts?: ZodAdapterOptions) => build("aadhaar", opts);
export const zGSTIN = (opts?: ZodAdapterOptions) => build("gstin", opts);
export const zIFSC = (opts?: ZodAdapterOptions) => build("ifsc", opts);
export const zUpiVpa = (opts?: ZodAdapterOptions) => build("upiVpa", opts);
export const zIndianMobile = (opts?: ZodAdapterOptions) => build("mobile", opts);
