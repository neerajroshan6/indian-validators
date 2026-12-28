import type { ValidationResult } from "../result.js";
import { validatePAN } from "../pan.js";
import { validateAadhaar } from "../aadhaar.js";
import { validateGSTIN } from "../gstin.js";
import { validateIFSC } from "../ifsc.js";
import { validateUpiVpa } from "../upi.js";
import { validateIndianMobile } from "../mobile.js";

export type Validator = (input: string) => ValidationResult<string>;

export const VALIDATORS = {
  pan: { fn: validatePAN as Validator, message: "Invalid PAN" },
  aadhaar: { fn: validateAadhaar as Validator, message: "Invalid Aadhaar number" },
  gstin: { fn: validateGSTIN as Validator, message: "Invalid GSTIN" },
  ifsc: { fn: validateIFSC as Validator, message: "Invalid IFSC" },
  upiVpa: { fn: validateUpiVpa as Validator, message: "Invalid UPI ID" },
  mobile: { fn: validateIndianMobile as Validator, message: "Invalid mobile number" },
} as const;

export type ValidatorName = keyof typeof VALIDATORS;
export type MessageOption = string | ((error: string) => string);

export const resolveMessage = (name: ValidatorName, error: string, message?: MessageOption): string =>
  typeof message === "function" ? message(error) : (message ?? VALIDATORS[name].message);
