# Audit Baseline — `nepal-locations`

**Date:** 2026-12-22  
**Branch:** `main` (`fa8bd86`)  
**Runtime:** Node.js `v22.13.1`  
**Package Version:** `1.0.0` (not yet published on npm registry)

---

## 1. Existing Architecture & Public Exports
- **Structure:** Modular TypeScript (`src/types/index.ts`, `src/data/*.json` + `src/data/*.ts`, `src/services/*.ts`, `src/utils/*.ts`, `src/address-model.ts`, `src/index.ts`).
- **Runtime Dependencies:** `0` (`npm audit --omit=dev` → `0` vulnerabilities).
- **Public Exports (`src/index.ts`):**
  - `getCountry`, `getDatasetMetadata`
  - `getProvinces`, `getProvinceById`, `getProvinceByName`
  - `getDistricts`, `getDistrictById`, `getDistrictByName`
  - `getMunicipalities`, `getMunicipalityById`, `getMunicipalitiesByName`, `getMunicipalityByName`
  - `getWards`, `getWard`, `getWardById`
  - `getLocalities`, `getLocalityById`
  - `searchLocations`
  - `validateAddress`, `createNepalAddress`, `formatNepalAddress`, `matchReverseGeocodeToNepal`
  - `paginate`, `validateDatasets`
- **Subpath Exports (`package.json`):** `.`, `./address`, `./data/country`, `./data/provinces`, `./data/districts`, `./data/municipalities`, `./data/localities`.

---

## 2. Baseline Dataset Counts & Validation
- `npm run validate:data`: **Passed** (`Errors: 0, Warnings: 86, Info: 94`)
  - Provinces: `7`
  - Districts: `77` (`21` Mountain, `35` Hill, `21` Terai; `77` verified DPO postal codes)
  - Local Levels: `753` (`6` Metropolitan, `11` Sub-Metropolitan, `276` Municipalities, `460` Rural Municipalities)
  - Wards: `6,743`
  - Localities: `87` (`86` `MISSING_LOCALITY_NEPALI_NAME` warnings)

---

## 3. Baseline Test, Coverage, Lint & Build Results
- `npm run typecheck`: **Passed** (`0` errors)
- `npm run lint`: **Passed** (`0` errors)
- `npm run test:coverage`: **4/4 files, 28/28 tests passed**
  - Statements/Lines: `77.08%`, Branches: `72.92%`, Functions: `100%`
- `npm run build`: **Passed** (`0` errors, `0` warnings; ESM + CJS + `.d.ts` + `.d.cts`)

---

## 4. Baseline Performance Measurements (`npm run benchmark`)
| Operation | Iterations | Total Time | Throughput |
| :--- | ---: | ---: | ---: |
| `getProvinces()` | 50,000 | 11.12 ms | 4,497,535 ops/s |
| `getProvinceById('NP-P3')` | 50,000 | 20.50 ms | 2,438,596 ops/s |
| `getDistrictById('NP-D27')` | 50,000 | 13.06 ms | 3,827,693 ops/s |
| `getDistricts({ provinceId })` | 10,000 | 308.99 ms | 32,363 ops/s |
| `getMunicipalityById('NP-M2701')` | 50,000 | 12.06 ms | 4,147,553 ops/s |
| `getMunicipalities({ districtId })` | 5,000 | 1,249.05 ms | 4,003 ops/s |
| `getWards({ municipalityId })` | 10,000 | 566.83 ms | 17,642 ops/s |
| `getLocalities({ municipalityId })` | 10,000 | 624.67 ms | 16,009 ops/s |
| `searchLocations('Bhairahawa')` | 2,000 | 7,002.01 ms | 286 ops/s |
| `searchLocations('पोखरा')` | 2,000 | 5,651.16 ms | 354 ops/s |
| `validateAddress(valid)` | 5,000 | 1,352.86 ms | 3,696 ops/s |
| `matchReverseGeocodeToNepal()` | 2,000 | 450.56 ms | 4,439 ops/s |

---

## 5. Known Gaps Identified for Remediation
1. **Reverse Geocoding (Phase 1):** Needs ambiguous province/district/municipality candidate reporting, structured `matched`/`unmatched`/`confidence`/`candidates` detail API (`matchReverseGeocodeDetailed` + backward-compatible `matchReverseGeocodeToNepal`), and documented heuristic confidence model.
2. **Locality Provenance (Phase 2):** `src/data/localities.json` lacks `verificationDate`, `verificationMethod`, `confidence` metadata and `DATA_PROVENANCE_REPORT.md` reviewing all 87 records.
3. **Immutability (Phase 3):** `src/services/ward.ts` generates unfrozen `Ward` objects; `searchLocations` results should also be frozen/isolated.
4. **Coordinate Validation (Phase 4):** `validateAddress` checks global `-90..90`/`-180..180` only, lacking Nepal-region boundary validation (`validateCoordinates` with configurable `nepalBounds` vs global mode and clear documentation of bounding-box limitations).
5. **Data Validation (Phase 5):** Needs warning classification (`expected`, `requires_verification`, `data_quality_issue`, `invalid_record`), duplicate alias/name collision checks, and metadata source/version checks.
6. **Search & Lookup Performance (Phase 6 & 10):** `searchLocations` (`286 ops/s`) re-normalizes ~3,400 strings per call; `getDistricts({ provinceId })` and `getMunicipalities({ districtId })` do linear array scans. Pre-indexed normalized entries and parent-ID maps will eliminate repeated work.
7. **Benchmarking & CI/Security (Phase 7, 10, 12):** `scripts/benchmark.ts` lacks warm-up, multiple samples, min/median/avg/max, and memory stats; `.github/workflows/*.yml` actions should be pinned to commit SHAs.
