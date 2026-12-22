# nepal-locations

An offline-first, zero-dependency TypeScript and JavaScript package providing Nepal's complete administrative hierarchy and curated localities in both **English** and **Nepali (देवनागरी)**.

## Features

- **Complete Administrative Hierarchy:** 1 Country (`NP`), 7 Provinces, 77 Districts, 753 Local Levels (6 Metropolitan Cities, 11 Sub-Metropolitan Cities, 276 Municipalities, 460 Rural Municipalities), and 6,743 Wards.
- **Bilingual Support:** Official English and Nepali (Devanagari) names for all provinces, districts, local levels, and wards.
- **Separate Locality Dataset:** 87 curated urban toles, chowks, towns, and landmarks kept strictly separate from official administrative divisions, with explicit `verificationStatus` and `source` metadata.
- **Bilingual Search:** Case-insensitive search across English and Nepali names with entity-type filtering, parent scoping, and pagination.
- **Strongly Typed Address Model:** Validate, construct, format (EN/NP), and reverse-geocode (`NominatimAddress`) structured Nepal addresses.
- **Zero Runtime Dependencies:** Works offline without external APIs or databases.
- **Dual Module & TypeScript Support:** Ships ESM (`.js`), CommonJS (`.cjs`), and TypeScript declarations (`.d.ts` / `.d.cts`) with tree-shakeable subpath exports.

---

## Installation

```bash
npm install nepal-locations
```

---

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

const nepal = getCountry();
console.log(nepal.totalProvinces, nepal.totalDistricts, nepal.totalMunicipalities); // 7 77 753

const provinces = getProvinces();
const bagmatiDistricts = getDistricts({ provinceId: "NP-P3" });
const ktmMunicipalities = getMunicipalities({ districtName: "Kathmandu" });
const ktmMetroWards = getWards({ municipalityId: "NP-M2701" });
const ktmLocalities = getLocalities({ municipalityId: "NP-M2701" });
const results = searchLocations("Bhairahawa");
```

---

## Data Hierarchy & Dataset Coverage

| Administrative Level | Count | ID Format | Example |
| :--- | ---: | :--- | :--- |
| Country | 1 | `NP` | Nepal / नेपाल |
| Province | 7 | `NP-P1` – `NP-P7` | Bagmati Province / बागमती प्रदेश |
| District | 77 | `NP-D01` – `NP-D77` | Kathmandu / काठमाडौँ |
| Local Level | 753 | `NP-M{district}{index}` | Kathmandu Metropolitan City / काठमाडौँ महानगरपालिका |
| Ward | 6,743 | `{municipalityId}-W{nn}` | Ward No. 1 / वडा नं. १ |

### Local Level Breakdown (753)

- **Metropolitan City (`महानगरपालिका`):** 6
- **Sub-Metropolitan City (`उपमहानगरपालिका`):** 11
- **Municipality (`नगरपालिका`):** 276
- **Rural Municipality (`गाउँपालिका`):** 460

---

## Examples

### Province & District Examples

```ts
import {
  getProvinces,
  getProvinceById,
  getProvinceByName,
  getDistricts,
  getDistrictById,
  getDistrictByName,
} from "nepal-locations";

const allProvinces = getProvinces(); // 7 provinces
const bagmati = getProvinceById("NP-P3");
const koshi = getProvinceByName("कोशी प्रदेश");

const bagmatiDistricts = getDistricts({ provinceId: "NP-P3" }); // 13 districts
const ktm = getDistrictById("NP-D27");
const rukumEast = getDistrictByName("EasternRukum"); // Handles spacing variations
```

### Municipality & Ward Examples

```ts
import {
  getMunicipalities,
  getMunicipalityById,
  getMunicipalitiesByName,
  getMunicipalityByName,
  getWards,
  getWard,
  getWardById,
} from "nepal-locations";

// Filter by district and/or local government type
const ruralMunis = getMunicipalities({
  provinceId: "NP-P1",
  type: "Rural Municipality",
});

// Handle shared municipality names across districts (e.g. "Sunkoshi")
const sunkoshis = getMunicipalitiesByName("Sunkoshi");
const pokhara = getMunicipalityByName("Pokhara");
const ktmMetro = getMunicipalityById("NP-M2701");

// Wards
const allKtmWards = getWards({ municipalityId: "NP-M2701" }); // 32 wards
const ward5 = getWard("NP-M2701", 5);
const ward5ById = getWardById("NP-M2701-W05");
```

### English & Nepali Examples

```ts
import { getProvinceByName, getDistrictByName, searchLocations } from "nepal-locations";

const gandaki = getProvinceByName("गण्डकी प्रदेश");
const kathmandu = getDistrictByName("काठमाडौँ");

const pokharaResults = searchLocations("पोखरा");
const ruralResults = searchLocations("हतुवागढी गाउँपालिका");
```

### Search Examples

```ts
import { searchLocations, paginate } from "nepal-locations";

// Search across provinces, districts, municipalities, and localities
const bhairahawa = searchLocations("Bhairahawa");

// Filter by entity type and administrative classification
const metros = searchLocations("a", {
  types: ["municipality"],
  administrativeType: "Metropolitan City",
  limit: 6,
  offset: 0,
});

// Paginate any array result
const districtPage = paginate(searchLocations("pur"), { limit: 10, offset: 0 });
```

### Address Model Examples

```ts
import {
  validateAddress,
  createNepalAddress,
  formatNepalAddress,
  matchReverseGeocodeToNepal,
} from "nepal-locations";

// 1. Validate without throwing
const check = validateAddress({
  provinceName: "Bagmati Province",
  districtName: "Kathmandu",
  municipalityName: "Kathmandu Metropolitan City",
  wardNumber: 2,
  locality: "Lazimpat",
  postalCode: "44600",
});

if (!check.valid) {
  console.error(check.errors);
}

// 2. Create a validated address (throws on invalid input)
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

console.log(formatNepalAddress(address, { locale: "np", includeCountry: true }));
// "Lazimpat Road, Lazimpat, काठमाण्डौं महानगरपालिका-वडा नं. २, काठमाडौँ, बागमती प्रदेश, 44600, नेपाल"

// 3. Match Nominatim reverse-geocode response
const matched = matchReverseGeocodeToNepal({
  state: "Bagmati Province",
  district: "Kathmandu District",
  city: "Kathmandu",
  suburb: "Lazimpat",
  road: "Lazimpat Road",
});
```

---

## API Reference

### Country & Metadata
- `getCountry(): Country` — Returns country-level metadata and official counts for Nepal.
- `getDatasetMetadata(): DatasetMetadata` — Returns sources, last verification date, and breakdown counts.

### Provinces
- `getProvinces(): Province[]` — Returns all 7 provinces in official order (1–7).
- `getProvinceById(id: string): Province | undefined`
- `getProvinceByName(name: string): Province | undefined` — Case-insensitive English or Nepali lookup.

### Districts
- `getDistricts(filter?: DistrictFilter): District[]` — Filter by `provinceId`, `provinceName`, `limit`, `offset`.
- `getDistrictById(id: string): District | undefined`
- `getDistrictByName(name: string): District | undefined`

### Municipalities (Local Levels)
- `getMunicipalities(filter?: MunicipalityFilter): Municipality[]` — Filter by `districtId`, `districtName`, `provinceId`, `type`, `limit`, `offset`.
- `getMunicipalityById(id: string): Municipality | undefined`
- `getMunicipalitiesByName(name: string, districtId?: string): Municipality[]`
- `getMunicipalityByName(name: string, districtId?: string): Municipality | undefined`

### Wards
- `getWards(filter?: WardFilter): Ward[]` — Filter by `municipalityId`, `districtId`, `provinceId`, `wardNumber`, `limit`, `offset`.
- `getWard(municipalityId: string, wardNumber: number): Ward | undefined`
- `getWardById(id: string): Ward | undefined`

### Localities
- `getLocalities(filter?: LocalityFilter): Locality[]` — Filter by `municipalityId`, `districtId`, `provinceId`, `wardNumber`, `type`, `verifiedOnly`, `limit`, `offset`.
- `getLocalityById(id: string): Locality | undefined`

### Search, Address & Validation
- `searchLocations(query: string, options?: SearchOptions): SearchResultItem[]`
- `validateAddress(input: NepalAddressInput): AddressValidationResult`
- `createNepalAddress(input: NepalAddressInput): NepalAddress`
- `formatNepalAddress(address: NepalAddress, options?: { locale?: "en" | "np"; includeCountry?: boolean; includePostalCode?: boolean }): string`
- `matchReverseGeocodeToNepal(address: NominatimAddress): ReverseGeocodeResult`
- `paginate<T>(items: readonly T[], options?: PaginationOptions): PaginatedResult<T>`
- `validateDatasets(bundle?: DatasetBundle): ValidationReport`

---

## ESM, CommonJS & Subpath Exports

`nepal-locations` supports both ESM and CommonJS, plus subpath exports for tree-shaking individual datasets:

```ts
// ESM
import { getProvinces } from "nepal-locations";
import { validateAddress } from "nepal-locations/address";
import country from "nepal-locations/data/country";
import provinces from "nepal-locations/data/provinces";
import districts from "nepal-locations/data/districts";
import municipalities from "nepal-locations/data/municipalities";
import localities from "nepal-locations/data/localities";
```

```js
// CommonJS
const { getProvinces } = require("nepal-locations");
const { validateAddress } = require("nepal-locations/address");
const provinces = require("nepal-locations/data/provinces");
const districts = require("nepal-locations/data/districts");
```

---

## TypeScript & Runtime Support

- **TypeScript:** Built with strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`). Ships `.d.ts` (ESM) and `.d.cts` (CJS) declarations, verified under `moduleResolution: "NodeNext"`.
- **Node.js:** Package `engines.node` targets `>=18.0.0`. Directly tested on Node.js `v22.13.1` in both ESM and CommonJS.
- **Browser / Edge Compatibility:** The compiled bundle targets `ES2022` and uses only standard JavaScript data structures with zero Node.js built-ins or runtime dependencies (browser runtimes are not directly executed in the test suite).

---

## Error Handling

- Lookup functions (`getProvinceById`, `getDistrictById`, `getMunicipalityById`, `getWard`, `getWardById`, `getLocalityById`) return `undefined` for invalid, empty, or nullish IDs without throwing.
- Filter and search functions (`getDistricts`, `getMunicipalities`, `getWards`, `getLocalities`, `searchLocations`) return `[]` when no records match or when given an empty query.
- `validateAddress(input)` returns `{ valid: false, errors: AddressValidationIssue[] }` with structured field codes (such as `DISTRICT_PROVINCE_MISMATCH`, `INVALID_WARD_NUMBER`, `INVALID_POSTAL_CODE`, `INVALID_COORDINATES`).
- `createNepalAddress(input)` throws an `Error` with a descriptive field-by-field message if validation fails.

---

## Data Sources, Accuracy & Limitations

- **Authoritative Sources:**
  - Ministry of Federal Affairs and General Administration (MoFAGA), Government of Nepal (`https://sthaniya.gov.np`)
  - National Statistics Office (NSO / CBS Nepal)
- **Last Verified:** `2026-12-22` (see [metadata.json](./src/data/metadata.json)).
- **Limitations:**
  - `localities.json` currently contains `87` curated major urban toles, chowks, towns, and landmarks (not an exhaustive directory of all rural settlements in Nepal). `86` of those `87` localities currently have English names only (`Bhairahawa` includes `nameNp: "भैरहवा"`).
  - Postal codes and coordinates are only populated where verified.

---

## Contributing, Changelog & License

- **Contributing:** See [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
- **Changelog:** See [CHANGELOG.md](./CHANGELOG.md).
- **License:** [MIT](./LICENSE) © 2026 Manish Sahani.
