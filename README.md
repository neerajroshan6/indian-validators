# indian-validators

[![CI](https://github.com/neerajroshan6/indian-validators/actions/workflows/ci.yml/badge.svg)](https://github.com/neerajroshan6/indian-validators/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/@neerajroshan6/indian-validators)](https://www.npmjs.com/package/@neerajroshan6/indian-validators) [![license](https://img.shields.io/npm/l/@neerajroshan6/indian-validators)](https://github.com/neerajroshan6/indian-validators/blob/main/LICENSE) [![node](https://img.shields.io/node/v/@neerajroshan6/indian-validators)](https://www.npmjs.com/package/@neerajroshan6/indian-validators) [![GitHub](https://img.shields.io/badge/GitHub-neerajroshan6%2Findian--validators-181717?logo=github)](https://github.com/neerajroshan6/indian-validators)

Validators for Indian identifiers in one dependency-free TypeScript package: PAN, Aadhaar (Verhoeff checksum), GSTIN (mod-36 checksum), IFSC, UPI VPA and mobile numbers. Optional Zod and Yup adapters.

- Zero runtime dependencies. ESM and CJS. Node 18+ and browsers.
- Each validator returns the normalized value or a stable error code, so UI copy stays yours.
- Error messages never echo the input, so validation failures are safe to log.

```sh
npm install @neerajroshan6/indian-validators
```

## Usage

```ts
import { validatePAN, isValidAadhaar, maskAadhaar, toE164 } from "@neerajroshan6/indian-validators";

validatePAN(" abcpe1234f ");    // { valid: true, value: "ABCPE1234F" }
validatePAN("ABCXE1234F");      // { valid: false, error: "ENTITY_TYPE" }
isValidAadhaar("2345 6789 0124"); // checks format, leading digit, Verhoeff checksum
maskAadhaar("234567890124");    // "XXXX XXXX 0124"
toE164("098765 43210");         // "+919876543210"
```

| Identifier | `validate*` / `is*` | Normalized value | Error codes | Helpers |
|---|---|---|---|---|
| PAN | `validatePAN` / `isValidPAN` | uppercase | `EMPTY` `FORMAT` `ENTITY_TYPE` | `panEntityType`, `PAN_ENTITY_TYPES` |
| Aadhaar | `validateAadhaar` / `isValidAadhaar` | 12 digits, separators stripped | `EMPTY` `FORMAT` `LEADING_DIGIT` `CHECKSUM` | `maskAadhaar` |
| GSTIN | `validateGSTIN` / `isValidGSTIN` | uppercase | `EMPTY` `FORMAT` `STATE_CODE` `PAN` `CHECKSUM` | `gstinCheckChar`, `isValidGstStateCode` |
| IFSC | `validateIFSC` / `isValidIFSC` | uppercase | `EMPTY` `FORMAT` | `ifscBankCode` |
| UPI VPA | `validateUpiVpa` / `isValidUpiVpa` | lowercase | `EMPTY` `FORMAT` `HANDLE_LENGTH` `HANDLE_FORMAT` | |
| Mobile | `validateIndianMobile` / `isValidIndianMobile` | bare 10 digits | `EMPTY` `FORMAT` `LEADING_DIGIT` | `toE164` |

`verhoeffValidate` and `verhoeffGenerate` are exported for other Verhoeff use.

## Zod

```ts
import { z } from "zod";
import { zPAN, zIndianMobile } from "@neerajroshan6/indian-validators/zod";

const KycForm = z.object({
  pan: zPAN(),
  mobile: zIndianMobile({ message: (code) => (code === "LEADING_DIGIT" ? "Must start with 6-9" : "Enter a valid mobile") }),
});
KycForm.parse({ pan: "abcpe1234f", mobile: "+91 98765 43210" }); // { pan: "ABCPE1234F", mobile: "9876543210" }
```

Each schema outputs the normalized value. The issue carries the error code in `params.error`. Works with Zod 3.22+ and Zod 4.

## Yup

```ts
import { object } from "yup";
import { yupGSTIN, yupIFSC } from "@neerajroshan6/indian-validators/yup";

const Bank = object({ gstin: yupGSTIN(), ifsc: yupIFSC().required() });
```

Empty values pass, following Yup convention. Chain `.required()` when the field is mandatory.

## What these checks do not cover

- Structure and checksum only. A valid result does not mean the PAN, Aadhaar, GSTIN, IFSC or VPA is issued or active. Use the issuing authority's verification API for that.
- `validateGSTIN` covers regular-taxpayer GSTINs (PAN-based, `Z` at position 14). TDS/TCS, NRI and OIDAR registrations use other formats and are rejected.
- UPI handles are checked for shape, not against the NPCI PSP list.

## Handling Aadhaar numbers

The Aadhaar Act 2016 and the DPDP Act 2023 restrict how Aadhaar numbers are stored and displayed. This library does not store or transmit anything. Use `maskAadhaar` for display and keep full numbers out of logs.

## Releasing

Releases run from GitHub Actions with [changesets](https://github.com/changesets/changesets) and npm trusted publishing. Nobody publishes from a laptop, and there is no npm token in the repo.

1. With your change, run `npx changeset`, pick patch, minor or major, describe the change, and commit the generated file.
2. On push to `main`, the Release workflow opens or updates a "chore: version packages" PR with the version bump and CHANGELOG entry.
3. Merging that PR publishes to npm with provenance and creates a GitHub release.

## License

MIT
