<div align="center">

# 📝 Changelog

All notable changes to **`nepal-locations`** are documented in this file.

[![SemVer](https://img.shields.io/badge/Versioning-SemVer_2.0.0-3B82F6?style=for-the-badge)](https://semver.org/)
[![Keep a Changelog](https://img.shields.io/badge/Format-Keep_a_Changelog-10B981?style=for-the-badge)](https://keepachangelog.com/en/1.1.0/)

</div>

---

## [1.0.0] — 2026-12-22

### ✨ Added
- **Complete Verified Administrative Dataset:**
  - `1` Country (`NP`)
  - `7` Provinces (English & नेपाली)
  - `77` Districts (English & नेपाली)
  - `753` Local Levels: `6` Metropolitan Cities, `11` Sub-Metropolitan Cities, `276` Municipalities, `460` Rural Municipalities (English & नेपाली, including normalized `गाउँपालिका`)
  - `6,743` Wards (deterministic `Ward` records per municipality)
- **Separate Locality Dataset (`src/data/localities.json`):** `87` curated urban toles, chowks, towns, and landmarks with explicit `verificationStatus` and `source` metadata.
- **Ecological Belts & Postal Codes:** All `77` districts include official `ecologicalBelt` (`Mountain`/`Hill`/`Terai`, `हिमाल`/`पहाड`/`तराई`) and verified 5-digit Nepal Postal Service DPO `postalCode`s, with `getDistricts({ ecologicalBelt })` filtering and address postal-code fallback.
- **Zero-Dependency TypeScript API:** `getCountry`, `getDatasetMetadata`, `getProvinces`, `getProvinceById`, `getProvinceByName`, `getDistricts`, `getDistrictById`, `getDistrictByName`, `getMunicipalities`, `getMunicipalityById`, `getMunicipalitiesByName`, `getMunicipalityByName`, `getWards`, `getWard`, `getWardById`, `getLocalities`, `getLocalityById`, `searchLocations` (with NFC Unicode normalization, deduplication, and Romanized/abbreviation matching).
- **Address Model & Reverse Geocoding:** Strongly typed `NepalAddress` with `validateAddress`, `createNepalAddress`, `formatNepalAddress` (EN/NP), and ambiguity-aware `matchReverseGeocodeToNepal`.
- **Tree-Shakeable Subpath Exports:** `nepal-locations/address`, `nepal-locations/data/country`, `nepal-locations/data/provinces`, `nepal-locations/data/districts`, `nepal-locations/data/municipalities`, `nepal-locations/data/localities`.
- **Immutable Access, Validation & Tooling:** Deep-frozen datasets, `validateDatasets`, `npm run validate:data` (including `--json` output), `npm run test:coverage`, `npm run benchmark`, ESM + CommonJS + `.d.ts` / `.d.cts` builds, and Vitest test suites.
