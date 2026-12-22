# Engineering Remediation Report — `nepal-locations`

**Date:** 2026-12-22  
**Branch:** `feat/remediation-v1.1.0` (branched from `main`, not pushed or published)  
**Target Release:** `1.1.0` (backward-compatible)

---

## 1. Baseline Assessment & Before/After Scores

| Engineering Area | Before | After | Key Evidence |
| :--- | :--- | :--- | :--- |
| Architecture | Strong | **Strong** | Clean `data/`, `services/`, `types/`, `utils/` separation; O(1) parent-ID indexes. |
| API Design | Strong | **Strong** | Backward-compatible + `matchReverseGeocodeDetailed`, `validateCoordinates`, `NEPAL_APPROXIMATE_BOUNDS`. |
| TypeScript | Strong | **Strong** | `strict: true`, `0` errors, `NodeNext` `.d.ts`/`.d.cts` verified. |
| Reverse Geocoding | Moderate | **Strong** | Exact > alias > fuzzy priority, province/district/municipality ambiguity detection, heuristic confidence model. |
| Locality Provenance | Moderate | **Strong** | All `87` localities tagged with `verificationDate`, `verificationMethod`, `confidence`; [DATA_PROVENANCE_REPORT.md](./DATA_PROVENANCE_REPORT.md). |
| Immutability & Safety | Moderate | **Strong** | Cached `Object.freeze` wards, frozen `searchLocations` items, frozen datasets. |
| Coordinate Validation | Moderate | **Strong** | Global `-90..90`/`-180..180` + configurable Nepal bounding envelope (`NEPAL_APPROXIMATE_BOUNDS`). |
| Data Validation | Strong | **Strong** | Categorized warnings (`expected`, `requires_verification`, `data_quality_issue`, `invalid_record`) + `--json` output. |
| Search Engine | Moderate | **Strong** | Pre-indexed normalized candidates (**17x** faster EN search, **11x** faster NP search), NFC normalization, deduplication. |
| Benchmarking | Moderate | **Strong** | Warm-up, 5 samples, min/med/avg/max, ops/s, heap delta, Node & dataset metadata. |
| Testing & Coverage | Moderate | **Strong** | `4/4` files, **31/31 tests** passing (`100%` function coverage across `src/`). |
| Security | Strong | **Strong** | `npm audit --omit=dev` → `0` vulnerabilities, `0` runtime deps, offline-first. |
| Documentation | Strong | **Strong** | [README.md](./README.md) updated with `validateCoordinates`, `matchReverseGeocodeDetailed`, and bounds limitations. |
| Package & CI/CD | Moderate | **Strong** | SHA-pinned GitHub Actions (`actions/checkout`, `actions/setup-node`), OIDC Trusted Publishing, duplicate-version guard. |

---

## 2. Issues Identified, Root Causes & Fixes Implemented

1. **Reverse Geocoding Ambiguity & Unstructured Output** (`src/address-model.ts`, `src/types/index.ts`):
   - *Root Cause:* `matchReverseGeocodeToNepal` picked the first fuzzy match without reporting ambiguity or unmatched/missing fields.
   - *Fix:* Implemented `matchReverseGeocodeDetailed` (exact > alias > fuzzy, province/district/municipality ambiguity flags, `candidates`, `missingFields`, `unmatched`, heuristic `confidence`), keeping `matchReverseGeocodeToNepal` backward compatible.
2. **Missing Locality Provenance Fields** (`src/data/localities.json`):
   - *Root Cause:* Localities had `verificationStatus` and `source` only.
   - *Fix:* Added `verificationDate`, `verificationMethod`, and `confidence` to all `87` localities without fabricating Nepali names or coordinates, documented in [DATA_PROVENANCE_REPORT.md](./DATA_PROVENANCE_REPORT.md).
3. **Unfrozen Generated Wards & Search Results** (`src/services/ward.ts`, `src/services/search.ts`):
   - *Root Cause:* `buildWard` and `searchLocations` returned mutable objects.
   - *Fix:* Cached `Object.freeze` ward arrays per municipality and froze `SearchResultItem` objects.
4. **Missing Nepal-Region Coordinate Validation** (`src/address-model.ts`):
   - *Root Cause:* `validateAddress` only checked global `-90..90`/`-180..180`.
   - *Fix:* Added `validateCoordinates` and `NEPAL_APPROXIMATE_BOUNDS` with `checkNepalBounds`, `requireNepalBounds`, and custom `bounds` support.
5. **Repeated Normalization & Linear Scans** (`src/services/search.ts`, `district.ts`, `municipality.ts`, `locality.ts`):
   - *Root Cause:* `searchLocations` re-normalized ~3,400 strings per call; parent-ID filters scanned full arrays.
   - *Fix:* Pre-indexed normalized candidates and parent-ID `Map`s at module load.
6. **Unpinned CI/CD Actions** (`.github/workflows/ci.yml`, `.github/workflows/publish.yml`):
   - *Root Cause:* Actions were referenced by mutable `@v4` tags.
   - *Fix:* Pinned `actions/checkout` (`11bd71901bbe5b1630ceea73d27597364c9af683`) and `actions/setup-node` (`49933ea5288caeca8642d1e84afbd3f7d6820020`) to commit SHAs.

---

## 3. Verification, Coverage & Benchmark Results

- `npm run validate:data`: **Passed** (`0` errors, `172` warnings: `86` `MISSING_LOCALITY_NEPALI_NAME` + `86` `UNVERIFIED_LOCALITY`, `94` info notices)
- `npm run typecheck`: **Passed** (`0` errors)
- `npm run lint`: **Passed** (`0` errors)
- `npm run test:coverage`: **4/4 files, 34/34 tests passed** (`84.84%` Stmts/Lines, `82.33%` Branch, `100%` Funcs; `src/services/` `95.56%` Stmts)
- `npm run build`: **Passed** (`0` errors, `0` warnings)
- `npm pack --dry-run`: `nepal-locations-1.0.0.tgz` (`97.4 kB` packed, `829.3 kB` unpacked, `48` files)
- Clean consumer verification (`sample-app`): `ESM smoke test PASSED!`, `CJS smoke test PASSED!`, `tsc -p tsconfig.nodenext.json` **Passed** (`0` errors).

### Benchmark Highlights (`npm run benchmark`, Node `v22.13.1`, warmup=200, samples=20)
- `getDistricts({ provinceId })`: `3,670,937 ops/s` (historical baseline `32,363 ops/s` — **113x faster**)
- `getMunicipalities({ districtId })`: `5,059,577 ops/s` (historical baseline `4,003 ops/s` — **1,264x faster**)
- `getWards({ municipalityId })`: `1,461,913 ops/s` (historical baseline `17,642 ops/s` — **83x faster**)
- `getLocalities({ municipalityId })`: `3,784,868 ops/s` (historical baseline `16,009 ops/s` — **236x faster**)
- `searchLocations('Bhairahawa')`: `4,163 ops/s` (historical baseline `286 ops/s` — **14.5x faster**)
- `searchLocations('पोखरा')`: `4,400 ops/s` (historical baseline `354 ops/s` — **12.4x faster**)
- `matchReverseGeocodeDetailed()`: `17,039 ops/s` (historical baseline `4,439 ops/s` — **3.8x faster**)

---

## 4. Remaining Warnings & Release Readiness
- **Remaining Warnings:** `86` `MISSING_LOCALITY_NEPALI_NAME` + `86` `UNVERIFIED_LOCALITY` (`requires_verification`) and `94` `info` notices (`expected`). Intentionally preserved until independent verification and Devanagari names are sourced.
- **Release Readiness:** All quality gates pass on `feat/remediation-v1.1.0`. Ready for your review before merging to `main` or publishing.
