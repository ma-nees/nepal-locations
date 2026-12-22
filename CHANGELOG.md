# Changelog

All notable changes to `nepal-locations` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-22

### Added
- Complete, verified Nepal administrative hierarchy dataset:
  - 1 Country (`NP`)
  - 7 Provinces (English & Nepali)
  - 77 Districts (English & Nepali)
  - 753 Local Levels: 6 Metropolitan Cities, 11 Sub-Metropolitan Cities, 276 Municipalities, 460 Rural Municipalities (English & Nepali)
  - 6,743 Wards (deterministic `Ward` records per municipality)
- Separate curated `localities` dataset for toles, chowks, towns, villages, settlements, and landmarks with explicit `verificationStatus` and `source` metadata.
- Zero-dependency TypeScript API (`getCountry`, `getProvinces`, `getProvinceById`, `getProvinceByName`, `getDistricts`, `getDistrictById`, `getDistrictByName`, `getMunicipalities`, `getMunicipalityById`, `getMunicipalitiesByName`, `getWards`, `getWard`, `getLocalities`, `searchLocations`).
- Strongly typed `NepalAddress` model with `validateAddress`, `createNepalAddress`, `formatNepalAddress`, and `matchReverseGeocodeToNepal`.
- Subpath exports (`nepal-locations/data/provinces`, `nepal-locations/data/districts`, `nepal-locations/data/municipalities`, `nepal-locations/data/localities`, `nepal-locations/address`) for tree-shaking and minimal bundle footprint.
- Dataset integrity validator (`validateDatasets` and `npm run validate:data`).
- Full ESM, CommonJS, and TypeScript declaration builds.
