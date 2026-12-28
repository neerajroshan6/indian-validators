import { describe, expect, it } from "vitest";
import { verhoeffGenerate, verhoeffValidate } from "../src/index.js";

describe("verhoeff", () => {
  it("matches the reference vector 236 -> 3", () => {
    expect(verhoeffGenerate("236")).toBe(3);
    expect(verhoeffValidate("2363")).toBe(true);
  });

  it("detects single-digit errors and adjacent transpositions", () => {
    expect(verhoeffValidate("2364")).toBe(false);
    expect(verhoeffValidate("3263")).toBe(false);
  });

  it("round-trips generated check digits", () => {
    for (const base of ["12345", "98765432101", "500000000000"]) {
      expect(verhoeffValidate(base + verhoeffGenerate(base))).toBe(true);
    }
  });

  it("rejects non-digit input", () => {
    expect(verhoeffValidate("12a4")).toBe(false);
    expect(() => verhoeffGenerate("12a")).toThrow(TypeError);
  });
});
