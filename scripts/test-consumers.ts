import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const rootDir = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "nepal-locations-consumer-"));
const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const tscJs = path.join(rootDir, "node_modules", "typescript", "bin", "tsc");

function run(cmd: string, args: string[], cwd: string, useShell = false): string {
  return execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    shell: useShell,
  });
}

try {
  const packOut = run(
    npmCmd,
    ["pack", "--pack-destination", tmpDir, "--silent"],
    rootDir,
    process.platform === "win32",
  ).trim();
  const tgzName = packOut.split(/\r?\n/).pop()?.trim();
  if (!tgzName) {
    throw new Error(`Failed to determine packed tarball name from: ${packOut}`);
  }
  const tgzPath = path.join(tmpDir, tgzName);

  const appDir = path.join(tmpDir, "consumer-app");
  fs.mkdirSync(appDir, { recursive: true });
  fs.writeFileSync(
    path.join(appDir, "package.json"),
    JSON.stringify({ name: "consumer-smoke", version: "1.0.0", private: true }, null, 2),
  );

  run(npmCmd, ["install", tgzPath, "--no-audit", "--no-fund"], appDir, process.platform === "win32");

  const installedPkgs = fs
    .readdirSync(path.join(appDir, "node_modules"))
    .filter((name) => !name.startsWith("."));
  if (installedPkgs.length !== 1 || installedPkgs[0] !== "nepal-locations") {
    throw new Error(
      `Expected zero runtime dependencies (only nepal-locations), found: ${installedPkgs.join(", ")}`,
    );
  }

  fs.writeFileSync(
    path.join(appDir, "test-esm.mjs"),
    `import assert from "node:assert/strict";
import {
  getCountry,
  getProvinces,
  getDistricts,
  getMunicipalities,
  getWards,
  getLocalities,
  searchLocations,
  createNepalAddress,
  formatNepalAddress,
} from "nepal-locations";
import { validateAddress, validateCoordinates } from "nepal-locations/address";
import country from "nepal-locations/data/country";
import provinces from "nepal-locations/data/provinces";
import districts from "nepal-locations/data/districts";
import municipalities from "nepal-locations/data/municipalities";
import localities from "nepal-locations/data/localities";

assert.equal(getCountry().id, "NP");
assert.equal(getProvinces().length, 7);
assert.equal(getDistricts().length, 77);
assert.equal(getMunicipalities().length, 753);
assert.equal(getWards().length, 6743);
assert.equal(getLocalities().length, 87);
assert.equal(searchLocations("Ktm").some((r) => r.name === "Kathmandu"), true);
assert.equal(validateCoordinates({ latitude: 27.7172, longitude: 85.324 }).withinNepalBounds, true);
const addr = createNepalAddress({
  provinceName: "Bagmati Province",
  districtName: "Kathmandu",
  municipalityName: "Kathmandu Metropolitan City",
  wardNumber: 2,
});
assert.ok(formatNepalAddress(addr).includes("Kathmandu Metropolitan City-2"));
assert.equal(validateAddress({ provinceId: "NP-P3", districtName: "Kathmandu", municipalityName: "Kathmandu Metropolitan City", wardNumber: 2 }).valid, true);
assert.equal(country.id, "NP");
assert.equal(provinces.length, 7);
assert.equal(districts.length, 77);
assert.equal(municipalities.length, 753);
assert.equal(localities.length, 87);
console.log("ESM consumer test PASSED");
`,
  );

  fs.writeFileSync(
    path.join(appDir, "test-cjs.cjs"),
    `const assert = require("node:assert/strict");
const {
  getCountry,
  getProvinces,
  getDistricts,
  getMunicipalities,
  getWards,
  searchLocations,
} = require("nepal-locations");
const { validateAddress } = require("nepal-locations/address");
const provinces = require("nepal-locations/data/provinces");
const districts = require("nepal-locations/data/districts");

assert.equal(getCountry().id, "NP");
assert.equal(getProvinces().length, 7);
assert.equal(getDistricts().length, 77);
assert.equal(getMunicipalities().length, 753);
assert.equal(getWards().length, 6743);
assert.equal(searchLocations("पोखरा").length > 0, true);
assert.equal(validateAddress({ provinceId: "NP-P3", districtName: "Kathmandu", municipalityName: "Kathmandu Metropolitan City", wardNumber: 2 }).valid, true);
assert.equal(Array.isArray(provinces), true);
assert.equal(provinces.length, 7);
assert.equal(Array.isArray(districts), true);
assert.equal(districts.length, 77);
console.log("CJS consumer test PASSED");
`,
  );

  fs.writeFileSync(
    path.join(appDir, "test-ts.ts"),
    `import {
  getCountry,
  getProvinces,
  getDistricts,
  getMunicipalities,
  getWards,
  getLocalities,
  searchLocations,
  createNepalAddress,
  matchReverseGeocodeDetailed,
  type Province,
  type NepalAddress,
} from "nepal-locations";
import { validateAddress, validateCoordinates } from "nepal-locations/address";
import provinces from "nepal-locations/data/provinces";

const c = getCountry();
const id: "NP" = c.id;
const p: Province[] = getProvinces();
const d = getDistricts({ ecologicalBelt: "Mountain" });
const m = getMunicipalities({ districtId: d[0]?.id });
const w = getWards({ municipalityId: m[0]?.id });
const l = getLocalities({ provinceId: "NP-P5", verifiedOnly: true });
const s = searchLocations("Bhairahawa");
const addr: NepalAddress = createNepalAddress({
  provinceName: "Bagmati Province",
  districtName: "Kathmandu",
  municipalityName: "Kathmandu Metropolitan City",
  wardNumber: 2,
});
const check = validateAddress({
  provinceId: "NP-P3",
  districtName: "Kathmandu",
  municipalityName: "Kathmandu Metropolitan City",
  wardNumber: 2,
});
const coord = validateCoordinates({ latitude: 27.7, longitude: 85.3 });
const rg = matchReverseGeocodeDetailed({ state: "Bagmati Province", district: "Kathmandu", city: "Kathmandu" });
void [id, p, w, l, s, addr, check, coord, rg, provinces];
`,
  );

  fs.writeFileSync(
    path.join(appDir, "tsconfig.nodenext.json"),
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "NodeNext",
          moduleResolution: "NodeNext",
          strict: true,
          noEmit: true,
          skipLibCheck: false,
        },
        include: ["test-ts.ts"],
      },
      null,
      2,
    ),
  );

  console.log(run(process.execPath, ["test-esm.mjs"], appDir).trim());
  console.log(run(process.execPath, ["test-cjs.cjs"], appDir).trim());
  run(process.execPath, [tscJs, "-p", "tsconfig.nodenext.json"], appDir);
  console.log("TypeScript NodeNext consumer test PASSED");
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
