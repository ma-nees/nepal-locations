# API Compatibility Report — `nepal-locations`

**Branch:** `chore/release-1.0.0` (base `main`: `c77cacc`)  
**Target Release:** `1.0.0` (first public npm release)

---

## 1. Backward Compatibility with `v1.0.0`

All `v1.0.0` public exports in [src/index.ts](./src/index.ts) and subpath exports in [package.json](./package.json) are preserved with **zero breaking changes**:

- **Root Entry (`.`):** `getCountry`, `getDatasetMetadata`, `getProvinces`, `getProvinceById`, `getProvinceByName`, `getDistricts`, `getDistrictById`, `getDistrictByName`, `getMunicipalities`, `getMunicipalityById`, `getMunicipalitiesByName`, `getMunicipalityByName`, `getWards`, `getWard`, `getWardById`, `getLocalities`, `getLocalityById`, `searchLocations`, `validateAddress`, `createNepalAddress`, `formatNepalAddress`, `matchReverseGeocodeToNepal`, `paginate`, `validateDatasets`.
- **Additive Non-Breaking Exports:**
  - `validateCoordinates`, `NEPAL_APPROXIMATE_BOUNDS`
  - `matchReverseGeocodeDetailed`
  - Optional `ecologicalBelt` filter on `getDistricts` and `ecologicalBelt`/`ecologicalBeltNp`/`postalCode` on `District`
  - Optional `ambiguous` and `matchedBy` fields on `ReverseGeocodeResult`
- **Subpath Exports:** `./address`, `./data/country`, `./data/provinces`, `./data/districts`, `./data/municipalities`, `./data/localities`.

---

## 2. Module & Type Declaration Compatibility

| Target / Mode | Verification Method | Status |
| :--- | :--- | :--- |
| **ESM (`.js`)** | `node test-esm.mjs` against packed `.tgz` | **PASS** |
| **CommonJS (`.cjs`)** | `node test-cjs.cjs` against packed `.tgz` (including array subpath `require`) | **PASS** |
| **TypeScript `NodeNext` (`.d.ts` / `.d.cts`)** | `tsc -p tsconfig.nodenext.json` (`skipLibCheck: false`) against packed `.tgz` | **PASS** |
| **Runtime Immutability** | `Object.isFrozen` + strict-mode mutation throw tests | **PASS** |
