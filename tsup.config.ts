import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts", "adapters/zod": "src/adapters/zod.ts", "adapters/yup": "src/adapters/yup.ts" },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  external: ["zod", "yup"],
});
