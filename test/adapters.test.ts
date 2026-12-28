import { describe, expect, it } from "vitest";
import { z } from "zod";
import { object } from "yup";
import { zAadhaar, zIndianMobile, zPAN } from "../src/adapters/zod.js";
import { yupIndianMobile, yupPAN } from "../src/adapters/yup.js";
import { verhoeffGenerate } from "../src/index.js";

const SYNTH_AADHAAR = "23456789012" + verhoeffGenerate("23456789012");

describe("zod adapter", () => {
  it("outputs normalized values", () => {
    const schema = z.object({ pan: zPAN(), mobile: zIndianMobile(), aadhaar: zAadhaar() });
    expect(schema.parse({ pan: "abcpe1234f", mobile: "+91 98765 43210", aadhaar: SYNTH_AADHAAR })).toEqual({
      pan: "ABCPE1234F", mobile: "9876543210", aadhaar: SYNTH_AADHAAR,
    });
  });
  it("reports error code and custom message", () => {
    const r = zPAN({ message: (e) => `pan:${e}` }).safeParse("ABCXE1234F");
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0]?.message).toBe("pan:ENTITY_TYPE");
      expect((r.error.issues[0] as { params?: { error: string } }).params?.error).toBe("ENTITY_TYPE");
    }
  });
  it("does not echo input in default message", () => {
    const r = zAadhaar().safeParse("234567890120");
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0]?.message).toBe("Invalid Aadhaar number");
  });
});

describe("yup adapter", () => {
  it("normalizes valid values", async () => {
    const schema = object({ pan: yupPAN(), mobile: yupIndianMobile() });
    await expect(schema.validate({ pan: " abcpe1234f", mobile: "09876543210" })).resolves.toEqual({
      pan: "ABCPE1234F", mobile: "9876543210",
    });
  });
  it("rejects invalid with message", async () => {
    await expect(yupPAN().validate("bad")).rejects.toThrow("Invalid PAN");
  });
  it("lets empty pass unless required", async () => {
    await expect(yupPAN().validate(undefined)).resolves.toBeUndefined();
    await expect(yupPAN().required().validate(undefined)).rejects.toThrow();
  });
});
