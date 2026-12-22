# nepal-locations

A lightweight, offline-first, zero-dependency TypeScript/JavaScript package providing Nepal's complete administrative hierarchy and curated localities in both **English** and **Nepali (देवनागरी)**.

- **1 Country** (`NP`)
- **7 Provinces** (with headquarters & Nepali names)
- **77 Districts** (with headquarters & Nepali names)
- **753 Local Levels** (6 Metropolitan Cities, 11 Sub-Metropolitan Cities, 276 Municipalities, 460 Rural Municipalities)
- **6,743 Wards** (verified ward counts & deterministic ward records)
- **Separate Locality Dataset** (toles, chowks, towns, villages, settlements, and landmarks with verification metadata)
- **Zero runtime dependencies** — works offline in Node.js, browsers, edge runtimes, and React/Next.js apps
- **Dual ESM + CommonJS + TypeScript declarations** with subpath exports for tree-shaking

---

## Installation

```bash
npm install nepal-locations
```

## Quick Start

```ts
import {
  getCountry,
  getProvinces,
  getDistricts,
  getMunicipalities,
  getWards,
  getLocalities,
  searchLocations,
} from "nepal-locations";

const country = getCountry();
const provinces = getProvinces(); // 7 provinces

const bagmatiDistricts = getDistricts({ provinceId: "NP-P3" }); // 13 districts
const ktmMunicipalities = getMunicipalities({ districtName: "Kathmandu" });
const ktmWards = getWards({ municipalityId: "NP-M2706" }); // 32 wards

const toles = getLocalities({ municipalityId: "NP-M2706" });
const results = searchLocations("Bhairahawa");
```

---

## Administrative Hierarchy

| Level | Count | ID Format | Example |
| :--- | ---: | :--- | :--- |
| Country | 1 | `NP` | Nepal / नेपाल |
| Province | 7 | `NP-P1` – `NP-P7` | Bagmati Province / बागमती प्रदेश |
| District | 77 | `NP-D01` – `NP-D77` | Kathmandu / काठमाडौँ |
| Local Level | 753 | `NP-M{district}{index}` | Kathmandu Metropolitan City / काठमाडौँ महानगरपालिका |
| Ward | 6,743 | `{municipalityId}-W{nn}` | Ward No. 1 / वडा नं. १ |

### Local Level Breakdown (753)

- **Metropolitan City (महानगरपालिका):** 6
- **Sub-Metropolitan City (उपमहानगरपालिका):** 11
- **Municipality (नगरपालिका):** 276
- **Rural Municipality (गाउँपालिका):** 460

---

## API Reference

### Country & Metadata
- `getCountry(): Country` — Returns Nepal metadata and official counts.
- `getDatasetMetadata(): DatasetMetadata` — Returns sources, verification date, and breakdown counts.

### Provinces
- `getProvinces(): Province[]`
- `getProvinceById(id: string): Province | undefined`
- `getProvinceByName(name: string): Province | undefined` (English or Nepali, case-insensitive)

### Districts
- `getDistricts(filter?: { provinceId?: string; provinceName?: string; limit?: number; offset?: number }): District[]`
- `getDistrictById(id: string): District | undefined`
- `getDistrictByName(name: string): District | undefined` (handles spacing variants like `"Eastern Rukum"` / `"EasternRukum"`)

### Municipalities (Local Levels)
- `getMunicipalities(filter?: { districtId?: string; districtName?: string; provinceId?: string; type?: LocalGovernmentType; limit?: number; offset?: number }): Municipality[]`
- `getMunicipalityById(id: string): Municipality | undefined`
- `getMunicipalitiesByName(name: string, districtId?: string): Municipality[]`
- `getMunicipalityByName(name: string, districtId?: string): Municipality | undefined`

### Wards
- `getWards(filter?: { municipalityId?: string; districtId?: string; provinceId?: string; wardNumber?: number; limit?: number; offset?: number }): Ward[]`
- `getWard(municipalityId: string, wardNumber: number): Ward | undefined`
- `getWardById(id: string): Ward | undefined`

### Localities (Informal Areas)
- `getLocalities(filter?: { municipalityId?: string; districtId?: string; provinceId?: string; wardNumber?: number; type?: LocalityType; verifiedOnly?: boolean; limit?: number; offset?: number }): Locality[]`
- `getLocalityById(id: string): Locality | undefined`

### Bilingual Search
- `searchLocations(query: string, options?: SearchOptions): SearchResultItem[]`
  - Supports English and Nepali (`"पोखरा"`, `"Bhairahawa"`, `"kathmandu"`).
  - Filter by `types`, `administrativeType`, `provinceId`, `districtId`, `municipalityId`, `includeLocalities`, `limit`, `offset`.

### Address Model & Reverse Geocoding
- `validateAddress(input: NepalAddressInput): AddressValidationResult`
- `createNepalAddress(input: NepalAddressInput): NepalAddress`
- `formatNepalAddress(address: NepalAddress, options?: { locale?: "en" | "np"; includeCountry?: boolean; includePostalCode?: boolean }): string`
- `matchReverseGeocodeToNepal(address: NominatimAddress): ReverseGeocodeResult`

---

## Subpath Imports (Tree-Shaking)

Import only the dataset you need to minimize client bundle size:

```ts
import provinces from "nepal-locations/data/provinces";
import districts from "nepal-locations/data/districts";
import municipalities from "nepal-locations/data/municipalities";
import localities from "nepal-locations/data/localities";
import { validateAddress } from "nepal-locations/address";
```

---

## Practical Examples

### 1. Cascading Address Form
```ts
import { getProvinces, getDistricts, getMunicipalities, getWards } from "nepal-locations";

const provinces = getProvinces();
const districts = getDistricts({ provinceId: selectedProvinceId });
const municipalities = getMunicipalities({ districtId: selectedDistrictId });
const wards = getWards({ municipalityId: selectedMunicipalityId });
```

### 2. E-Commerce & Delivery Address Validation
```ts
import { createNepalAddress, formatNepalAddress } from "nepal-locations";

const address = createNepalAddress({
  provinceName: "Bagmati Province",
  districtName: "Kathmandu",
  municipalityName: "Kathmandu Metropolitan City",
  wardNumber: 2,
  locality: "Lazimpat",
  street: "Lazimpat Road",
  postalCode: "44600",
});

console.log(formatNepalAddress(address, { includeCountry: true }));
// "Lazimpat Road, Lazimpat, Kathmandu Metropolitan City-2, Kathmandu, Bagmati Province, 44600, Nepal"
```

### 3. Tourism & Location Search (English + Nepali)
```ts
import { searchLocations } from "nepal-locations";

const pokhara = searchLocations("पोखरा", { types: ["municipality"] });
const urbanToles = searchLocations("Lakeside", { includeLocalities: true });
```

---

## Data Sources & Limitations

- **Administrative Hierarchy:** Verified against the Ministry of Federal Affairs and General Administration (MoFAGA) and National Statistics Office (NSO) Nepal records (7 provinces, 77 districts, 753 local levels, 6,743 wards).
- **Localities:** `localities.json` contains curated major urban toles, chowks, towns, and landmarks with explicit `verificationStatus` and `source` fields. It is not an exhaustive list of every rural settlement in Nepal.

## Versioning & Update Policy

Follows [Semantic Versioning](https://semver.org/). Administrative boundary or name changes enacted by the Government of Nepal are released in minor/patch updates after dataset validation (`npm run validate:data`).

## License

[MIT](./LICENSE)
