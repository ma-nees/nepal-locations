# API Surface & Compatibility Report — `nepal-locations@1.0.0`

**Branch:** `chore/final-remediation-1.0.0` (base `main`: `b4da4bf`)  
**Target Release:** `1.0.0` (first public npm release)

---

## 1. Initial Public API Surface (`1.0.0`)

Because `1.0.0` is the **first public npm release** of `nepal-locations`, there is no prior published npm version to maintain compatibility against. All public exports in [src/index.ts](./src/index.ts) and subpath exports in [package.json](./package.json) establish the `1.0.0` SemVer contract:

- **Root Entry (`.`):**
  - Country & Metadata: `getCountry`, `getDatasetMetadata`
  - Provinces: `getProvinces`, `getProvinceById`, `getProvinceByName`
  - Districts: `getDistricts`, `getDistrictById`, `getDistrictByName`
  - Municipalities: `getMunicipalities`, `getMunicipalityById`, `getMunicipalitiesByName`, `getMunicipalityByName`
  - Wards: `getWards`, `getWard`, `getWardById`
  - Localities: `getLocalities`, `getLocalityById`
  - Search & Pagination: `searchLocations`, `paginate`
  - Address, Coordinates & Reverse Geocoding: `validateAddress`, `createNepalAddress`, `formatNepalAddress`, `validateCoordinates`, `NEPAL_APPROXIMATE_BOUNDS`, `matchReverseGeocodeToNepal`, `matchReverseGeocodeDetailed`
  - Validation: `validateDatasets`
- **Subpath Exports:** `./address`, `./data/country`, `./data/provinces`, `./data/districts`, `./data/municipalities`, `./data/localities`.

---

## 2. Module & Type Declaration Compatibility

| Target / Mode | Verification Method | Status |
| :--- | :--- | :--- |
| **ESM (`.js`)** | Automated `npm run test:consumers` against packed `.tgz` | **PASS** |
| **CommonJS (`.cjs`)** | Automated `npm run test:consumers` against packed `.tgz` (including array subpath `require`) | **PASS** |
| **TypeScript `NodeNext` (`.d.ts` / `.d.cts`)** | Automated `npm run test:consumers` (`tsc --noEmit`, `skipLibCheck: false`) against packed `.tgz` | **PASS** |
| **Runtime Immutability** | `Object.isFrozen` + strict-mode mutation throw tests | **PASS** |
