import { describe, expect, it } from "vitest";
import {
  gstinCheckChar, ifscBankCode, isValidGstStateCode, maskAadhaar, panEntityType, toE164,
  validateAadhaar, validateGSTIN, validateIFSC, validateIndianMobile, validatePAN, validateUpiVpa, verhoeffGenerate,
} from "../src/index.js";

// Synthetic fixtures only: check digits are computed, never copied from real records.
const aadhaarBase = "23456789012";
const SYNTH_AADHAAR = aadhaarBase + verhoeffGenerate(aadhaarBase);
const gstinBase = "29ABCPE1234F1Z";
const SYNTH_GSTIN = gstinBase + gstinCheckChar(gstinBase);

describe("PAN", () => {
  it("accepts and normalizes", () => {
    expect(validatePAN(" abcpe1234f ")).toEqual({ valid: true, value: "ABCPE1234F" });
    expect(panEntityType("ABCCE1234F")).toBe("C");
  });
  it.each([
    ["", "EMPTY"],
    ["ABCPE1234", "FORMAT"],
    ["ABCP11234F", "FORMAT"],
    ["ABCXE1234F", "ENTITY_TYPE"],
  ])("%s -> %s", (input, error) => {
    expect(validatePAN(input)).toEqual({ valid: false, error });
  });
});

describe("Aadhaar", () => {
  it("accepts synthetic number with separators", () => {
    const spaced = SYNTH_AADHAAR.replace(/(\d{4})(?=\d)/g, "$1 ");
    expect(validateAadhaar(spaced)).toEqual({ valid: true, value: SYNTH_AADHAAR });
  });
  it("rejects bad checksum", () => {
    const last = Number(SYNTH_AADHAAR[11]);
    const broken = SYNTH_AADHAAR.slice(0, 11) + ((last + 1) % 10);
    expect(validateAadhaar(broken)).toEqual({ valid: false, error: "CHECKSUM" });
  });
  it("rejects leading 0/1 and wrong length", () => {
    expect(validateAadhaar("1" + SYNTH_AADHAAR.slice(1))).toEqual({ valid: false, error: "LEADING_DIGIT" });
    expect(validateAadhaar("12345")).toEqual({ valid: false, error: "FORMAT" });
    expect(validateAadhaar("")).toEqual({ valid: false, error: "EMPTY" });
  });
  it("masks all but last 4", () => {
    expect(maskAadhaar(SYNTH_AADHAAR)).toBe(`XXXX XXXX ${SYNTH_AADHAAR.slice(-4)}`);
    expect(maskAadhaar("12")).toBe("XX");
  });
});

describe("GSTIN", () => {
  it("accepts synthetic GSTIN", () => {
    expect(validateGSTIN(SYNTH_GSTIN.toLowerCase())).toEqual({ valid: true, value: SYNTH_GSTIN });
  });
  it("matches the GSTN published sample checksum", () => {
    expect(gstinCheckChar("27AAPFU0939F1Z")).toBe("V");
  });
  it.each([
    ["", "EMPTY"],
    ["29ABCPE1234F1Y5", "FORMAT"],
    ["29ABCPE1234F0Z5", "FORMAT"],
  ])("%s -> %s", (input, error) => {
    expect(validateGSTIN(input)).toEqual({ valid: false, error });
  });
  it("rejects bad state code, bad PAN and bad checksum", () => {
    const badState = "45ABCPE1234F1Z";
    expect(validateGSTIN(badState + gstinCheckChar(badState))).toEqual({ valid: false, error: "STATE_CODE" });
    const badPan = "29ABCXE1234F1Z";
    expect(validateGSTIN(badPan + gstinCheckChar(badPan))).toEqual({ valid: false, error: "PAN" });
    const wrong = SYNTH_GSTIN[14] === "0" ? "1" : "0";
    expect(validateGSTIN(gstinBase + wrong)).toEqual({ valid: false, error: "CHECKSUM" });
  });
  it("knows state codes", () => {
    expect(isValidGstStateCode("01")).toBe(true);
    expect(isValidGstStateCode("38")).toBe(true);
    expect(isValidGstStateCode("97")).toBe(true);
    expect(isValidGstStateCode("00")).toBe(false);
    expect(isValidGstStateCode("39")).toBe(false);
  });
});

describe("IFSC", () => {
  it("accepts and extracts bank code", () => {
    expect(validateIFSC("abcd0123456")).toEqual({ valid: true, value: "ABCD0123456" });
    expect(ifscBankCode("ABCD0XYZ123")).toBe("ABCD");
  });
  it("rejects missing zero and wrong length", () => {
    expect(validateIFSC("ABCD1123456")).toEqual({ valid: false, error: "FORMAT" });
    expect(validateIFSC("ABCD012345")).toEqual({ valid: false, error: "FORMAT" });
  });
});

describe("UPI VPA", () => {
  it("accepts and lowercases", () => {
    expect(validateUpiVpa("Test.User-01@OkBank")).toEqual({ valid: true, value: "test.user-01@okbank" });
  });
  it.each([
    ["", "EMPTY"],
    ["noatsign", "FORMAT"],
    ["a@bank", "FORMAT"],
    ["user@@bank", "FORMAT"],
    ["user@b", "HANDLE_LENGTH"],
    ["user@1bank", "HANDLE_FORMAT"],
    ["user@bank.com", "HANDLE_FORMAT"],
  ])("%s -> %s", (input, error) => {
    expect(validateUpiVpa(input)).toEqual({ valid: false, error });
  });
});

describe("Indian mobile", () => {
  it.each(["9876543210", "+91 98765 43210", "919876543210", "09876543210", "98765-43210"])("accepts %s", (input) => {
    expect(validateIndianMobile(input)).toEqual({ valid: true, value: "9876543210" });
  });
  it("rejects bad numbers", () => {
    expect(validateIndianMobile("5876543210")).toEqual({ valid: false, error: "LEADING_DIGIT" });
    expect(validateIndianMobile("98765")).toEqual({ valid: false, error: "FORMAT" });
    expect(validateIndianMobile("")).toEqual({ valid: false, error: "EMPTY" });
  });
  it("formats E.164", () => {
    expect(toE164("09876543210")).toBe("+919876543210");
    expect(toE164("123")).toBeUndefined();
  });
});
