import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "address-model": "src/address-model.ts",
    "data/country": "src/data/country.ts",
    "data/provinces": "src/data/provinces.ts",
    "data/districts": "src/data/districts.ts",
    "data/municipalities": "src/data/municipalities.ts",
    "data/localities": "src/data/localities.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  splitting: true,
  treeshake: true,
  minify: true,
  sourcemap: false,
  target: "es2022",
  outDir: "dist",
});
