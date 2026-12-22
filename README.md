<div align="center">

<img src="https://raw.githubusercontent.com/ma-nees/nepal-locations/main/assets/banner.svg" alt="nepal-locations 3D banner" width="100%" />

<br />
<br />

[![npm version](https://img.shields.io/npm/v/nepal-locations?style=for-the-badge&color=dc143c&logo=npm)](https://www.npmjs.com/package/nepal-locations)
[![License: MIT](https://img.shields.io/badge/License-MIT-003893?style=for-the-badge)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./tsconfig.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-10B981?style=for-the-badge)](./package.json)
[![Module Format](https://img.shields.io/badge/ESM_%2B_CJS-Dual-7C3AED?style=for-the-badge)](./package.json)
[![CI](https://img.shields.io/github/actions/workflow/status/ma-nees/nepal-locations/ci.yml?style=for-the-badge&label=CI&logo=github)](https://github.com/ma-nees/nepal-locations/actions)

<p>
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-data-hierarchy--coverage">Hierarchy</a> •
  <a href="#-interactive-examples">Examples</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-esm-commonjs--subpath-exports">Subpath Exports</a> •
  <a href="#-data-sources--limitations">Data Sources</a>
</p>

<img src="https://raw.githubusercontent.com/ma-nees/nepal-locations/main/assets/prayer-flags.svg" alt="Nepali Buddhist prayer flags divider" width="100%" />

</div>

---

## ✨ Why `nepal-locations`?

An **offline-first**, **zero-dependency** TypeScript & JavaScript SDK for Nepal's complete administrative hierarchy and curated localities in both **English** and **Nepali (देवनागरी)**.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🏛️ Official Administrative Data</h3>
      <ul>
        <li><strong>1</strong> Country (<code>NP</code>)</li>
        <li><strong>7</strong> Provinces with headquarters</li>
        <li><strong>77</strong> Districts with parent links</li>
        <li><strong>753</strong> Local Levels (Metro, Sub-Metro, Municipality, Rural)</li>
        <li><strong>6,743</strong> Wards with deterministic IDs</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>⚡ Developer-First Architecture</h3>
      <ul>
        <li><strong>Zero runtime dependencies</strong> — works 100% offline</li>
        <li><strong>English &amp; नेपाली</strong> bilingual lookup &amp; search</li>
        <li><strong>Tree-shakeable</strong> subpath exports for tiny bundles</li>
        <li><strong>Immutable</strong> frozen records &amp; strict TypeScript types</li>
        <li><strong>Address Model</strong> with validation, formatting &amp; Nominatim matching</li>
      </ul>
    </td>
  </tr>
</table>

---

## 📦 Installation

```bash
npm install nepal-locations
```

---

## 🚀 Quick Start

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

## 🗺️ Data Hierarchy & Coverage

```mermaid
flowchart LR
  C["🇳🇵 Country (1)<br/>NP"] --> P["Provinces (7)<br/>NP-P1 .. NP-P7"]
  P --> D["Districts (77)<br/>NP-D01 .. NP-D77"]
  D --> M["Local Levels (753)<br/>6 Metro · 11 Sub-Metro · 276 Muni · 460 Rural"]
  M --> W["Wards (6,743)<br/>{municipalityId}-W{nn}"]
  M -. "curated &amp; separate" .-> L["Localities (87)<br/>Toles · Chowks · Towns · Landmarks"]
```

| Level | Count | ID Format | Example (English / नेपाली) |
| :--- | ---: | :--- | :--- |
| **Country** | `1` | `NP` | Nepal / नेपाल |
| **Province** | `7` | `NP-P1` – `NP-P7` | Bagmati Province / बागमती प्रदेश |
| **District** | `77` | `NP-D01` – `NP-D77` | Kathmandu / काठमाडौँ |
| **Local Level** | `753` | `NP-M{district}{index}` | Kathmandu Metropolitan City / काठमाण्डौं महानगरपालिका |
| **Ward** | `6,743` | `{municipalityId}-W{nn}` | Ward No. 1 / वडा नं. १ |

<details>
<summary><strong>📊 View All 7 Provinces Breakdown (Districts, Local Levels &amp; Wards)</strong></summary>

| ID | Province | नेपाली | Headquarters | Districts | Local Levels | Wards |
| :--- | :--- | :--- | :--- | ---: | ---: | ---: |
| `NP-P1` | Koshi Province | कोशी प्रदेश | Biratnagar | 14 | 137 | 1,157 |
| `NP-P2` | Madhesh Province | मधेश प्रदेश | Janakpur | 8 | 136 | 1,271 |
| `NP-P3` | Bagmati Province | बागमती प्रदेश | Hetauda | 13 | 119 | 1,121 |
| `NP-P4` | Gandaki Province | गण्डकी प्रदेश | Pokhara | 11 | 85 | 759 |
| `NP-P5` | Lumbini Province | लुम्बिनी प्रदेश | Deukhuri | 12 | 109 | 983 |
| `NP-P6` | Karnali Province | कर्णाली प्रदेश | Birendranagar | 10 | 79 | 718 |
| `NP-P7` | Sudurpashchim Province | सुदूरपश्चिम प्रदेश | Godawari | 9 | 88 | 734 |
| **Total** | **Nepal** | **नेपाल** | **Kathmandu** | **77** | **753** | **6,743** |

</details>

---

## 💡 Interactive Examples

### 1. Provinces & Districts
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
const mountainDistricts = getDistricts({ ecologicalBelt: "Mountain" }); // 21 districts (Mountain / Hill / Terai)
const ktm = getDistrictById("NP-D27"); // includes ecologicalBelt & 5-digit postalCode ("44600")
const rukumEast = getDistrictByName("EasternRukum"); // Handles spacing variations
```

### 2. Municipalities, Rural Municipalities & Wards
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

// Filter by province and/or local government classification
const ruralMunis = getMunicipalities({
  provinceId: "NP-P1",
  type: "Rural Municipality",
});

// Disambiguate shared names across districts (e.g. "Sunkoshi")
const sunkoshis = getMunicipalitiesByName("Sunkoshi");
const pokhara = getMunicipalityByName("Pokhara");
const ktmMetro = getMunicipalityById("NP-M2701");

// Wards
const allKtmWards = getWards({ municipalityId: "NP-M2701" }); // 32 wards
const ward5 = getWard("NP-M2701", 5);
const ward5ById = getWardById("NP-M2701-W05");
```

### 3. Bilingual Search (English & नेपाली)
```ts
import { getProvinceByName, getDistrictByName, searchLocations, paginate } from "nepal-locations";

const gandaki = getProvinceByName("गण्डकी प्रदेश");
const kathmandu = getDistrictByName("काठमाडौँ");

const pokharaResults = searchLocations("पोखरा");
const ruralResults = searchLocations("हतुवागढी गाउँपालिका");
const bhairahawa = searchLocations("Bhairahawa");

// Smart abbreviations & Romanized variants
const ktmAbbrev = searchLocations("Ktm"); // Kathmandu
const pkrAbbrev = searchLocations("Pkr"); // Pokhara
const boudhaAlias = searchLocations("Boudha"); // Matches Bouddha

// Filter by entity type and administrative classification
const metros = searchLocations("a", {
  types: ["municipality"],
  administrativeType: "Metropolitan City",
  limit: 6,
  offset: 0,
});

// Paginate any array
const page = paginate(searchLocations("pur"), { limit: 10, offset: 0 });
```

### 4. Address Model & Reverse Geocoding
```ts
import {
  validateAddress,
  createNepalAddress,
  formatNepalAddress,
  matchReverseGeocodeToNepal,
} from "nepal-locations";

// Validate without throwing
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

// Build a validated address (throws descriptive Error on invalid input)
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

// Match Nominatim reverse-geocode payload
const matched = matchReverseGeocodeToNepal({
  state: "Bagmati Province",
  district: "Kathmandu District",
  city: "Kathmandu",
  suburb: "Lazimpat",
  road: "Lazimpat Road",
});
```

---

## 📚 API Reference

<details>
<summary><strong>Click to expand complete API Reference</strong></summary>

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
- `validateCoordinates(coordinates: Coordinates | null | undefined, options?: CoordinateValidationOptions): CoordinateValidationResult`
- `NEPAL_APPROXIMATE_BOUNDS` — Approximate WGS84 bounding envelope (`26.347..30.447`, `80.058..88.201`, not an exact political border)
- `validateAddress(input: NepalAddressInput, options?: { requireNepalBounds?: boolean }): AddressValidationResult`
- `createNepalAddress(input: NepalAddressInput, options?: { requireNepalBounds?: boolean }): NepalAddress`
- `formatNepalAddress(address: NepalAddress, options?: { locale?: "en" | "np"; includeCountry?: boolean; includePostalCode?: boolean }): string`
- `matchReverseGeocodeToNepal(address: NominatimAddress): ReverseGeocodeResult`
- `matchReverseGeocodeDetailed(address: NominatimAddress): DetailedReverseGeocodeResult`
- `paginate<T>(items: readonly T[], options?: PaginationOptions): PaginatedResult<T>`
- `validateDatasets(bundle?: DatasetBundle): ValidationReport`

</details>

---

## 🧩 ESM, CommonJS & Subpath Exports

Import only what you need for optimal bundle size:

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

## 🛡️ TypeScript, Runtime & Error Handling

- **TypeScript:** Built with `strict: true` and `noUncheckedIndexedAccess: true`. Ships `.d.ts` (ESM) and `.d.cts` (CJS) declarations, verified under `moduleResolution: "NodeNext"`.
- **Node.js:** `engines.node` targets `>=18.0.0`. Directly tested on Node.js `v22.13.1` in both ESM and CommonJS.
- **Browser / Edge:** Compiled to `ES2022` using standard JavaScript data structures with zero Node.js built-ins or runtime dependencies (browser runtimes are not directly executed in the test suite).
- **Immutability:** All returned dataset objects (`country`, `provinces`, `districts`, `municipalities`, `wards`, `localities`, and `searchLocations` results) are deeply frozen (`Object.freeze`) at runtime so consumers cannot accidentally mutate shared state.
- **Performance:** Parent-ID lookups (`getDistricts({ provinceId })`, `getMunicipalities({ districtId })`) use pre-built `Map` indexes (`> 2.5M ops/s` in Node `v22.13.1`), and `searchLocations` uses pre-normalized candidate indexes (`> 4,000 ops/s`). Run `npm run benchmark` to reproduce locally.
- **Predictable Error Handling:**
  - ID lookups return `undefined` on invalid, empty, or nullish IDs without throwing.
  - Filter & search functions return `[]` on empty queries or unmatched filters.
  - `validateAddress()` returns `{ valid: false, errors }` with structured error codes (`DISTRICT_PROVINCE_MISMATCH`, `INVALID_WARD_NUMBER`, `INVALID_POSTAL_CODE`, `INVALID_COORDINATES`).
  - `createNepalAddress()` throws an `Error` with field-level details on invalid input.

---

## 🔍 Data Sources & Limitations

- **Authoritative Sources:**
  - Ministry of Federal Affairs and General Administration (MoFAGA), Government of Nepal (`https://sthaniya.gov.np`)
  - National Statistics Office (NSO / CBS Nepal)
- **Last Verified:** `2026-12-22` (see [metadata.json](./src/data/metadata.json)).
- **Limitations:**
  - `localities.json` contains `87` curated major urban toles, chowks, towns, and landmarks (not an exhaustive directory of every rural settlement in Nepal). `86` of those `87` currently have English names only (`Bhairahawa` includes `nameNp: "भैरहवा"`).
  - Postal codes and coordinates are only included where verified.

---

## 🤝 Contributing, Security, Changelog & License

- **Contributing:** [CONTRIBUTING.md](./CONTRIBUTING.md) · **Maintenance Policy:** [MAINTENANCE.md](./MAINTENANCE.md)
- **Security:** [SECURITY.md](./SECURITY.md) · **Code of Conduct:** [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)
- **Changelog:** [CHANGELOG.md](./CHANGELOG.md)
- **License:** [MIT](./LICENSE) © 2026 Manish Sahani
