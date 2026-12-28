import { string } from "yup";
import { VALIDATORS, resolveMessage, type MessageOption, type ValidatorName } from "./shared.js";

export interface YupAdapterOptions {
  /** Static message, or a function of the error code (e.g. "CHECKSUM"). */
  message?: MessageOption;
}

// Normalizes valid input; empty values pass so `.required()` stays the caller's choice.
function build(name: ValidatorName, opts: YupAdapterOptions = {}) {
  const { fn } = VALIDATORS[name];
  return string()
    .transform((value: unknown) => {
      if (typeof value !== "string") return value;
      const r = fn(value);
      return r.valid ? r.value : value;
    })
    .test(`indian-validators-${name}`, function (value) {
      if (value === undefined || value === null || value === "") return true;
      const r = fn(value);
      return r.valid || this.createError({ message: resolveMessage(name, r.error, opts.message), params: { error: r.error } });
    });
}

export const yupPAN = (opts?: YupAdapterOptions) => build("pan", opts);
export const yupAadhaar = (opts?: YupAdapterOptions) => build("aadhaar", opts);
export const yupGSTIN = (opts?: YupAdapterOptions) => build("gstin", opts);
export const yupIFSC = (opts?: YupAdapterOptions) => build("ifsc", opts);
export const yupUpiVpa = (opts?: YupAdapterOptions) => build("upiVpa", opts);
export const yupIndianMobile = (opts?: YupAdapterOptions) => build("mobile", opts);
