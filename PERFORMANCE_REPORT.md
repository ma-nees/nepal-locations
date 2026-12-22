# Performance Report — `nepal-locations`

**Environment:** Node.js `v22.13.1`  
**Config:** `warmup=200`, `samples=5` (`scripts/benchmark.ts`)  
**Dataset:** `7` provinces, `77` districts, `753` municipalities, `6,743` wards, `87` localities

---

## Reproducible Benchmark Results (`npm run benchmark`)

| Operation | Iterations | Median | Min | Avg | Max | Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `getProvinces()` | 50,000 | 5.18 ms | 2.15 ms | 4.78 ms | 7.88 ms | **9,660,156 ops/s** |
| `getProvinceById('NP-P3')` | 50,000 | 6.04 ms | 5.01 ms | 6.26 ms | 8.12 ms | **8,282,808 ops/s** |
| `getDistrictById('NP-D27')` | 50,000 | 5.99 ms | 5.64 ms | 6.71 ms | 10.05 ms | **8,352,265 ops/s** |
| `getDistricts({ provinceId })` | 20,000 | 2.77 ms | 2.69 ms | 3.79 ms | 7.83 ms | **7,225,956 ops/s** |
| `getMunicipalityById('NP-M2701')` | 50,000 | 5.15 ms | 4.31 ms | 5.45 ms | 7.68 ms | **9,700,827 ops/s** |
| `getMunicipalities({ districtId })` | 20,000 | 3.30 ms | 3.22 ms | 4.57 ms | 9.31 ms | **6,069,619 ops/s** |
| `getWards({ municipalityId })` | 20,000 | 7.60 ms | 7.28 ms | 9.71 ms | 18.12 ms | **2,630,160 ops/s** |
| `getLocalities({ municipalityId })` | 20,000 | 3.05 ms | 2.93 ms | 4.09 ms | 8.08 ms | **6,556,517 ops/s** |
| `searchLocations('Bhairahawa')` | 5,000 | 1011.50 ms | 1005.18 ms | 1385.96 ms | 2552.20 ms | **4,943 ops/s** |
| `searchLocations('पोखरा')` | 5,000 | 1126.94 ms | 1111.58 ms | 1574.70 ms | 3371.09 ms | **4,437 ops/s** |
| `validateAddress(valid)` | 10,000 | 1123.23 ms | 1101.87 ms | 1160.14 ms | 1284.03 ms | **8,903 ops/s** |
| `matchReverseGeocodeDetailed()` | 5,000 | 252.44 ms | 249.14 ms | 264.71 ms | 313.51 ms | **19,806 ops/s** |

**Heap Delta:** `1.61 MB` across all benchmark suites.

---

## Key Optimizations Applied
1. **O(1) Parent-ID `Map` Indexes:** `districtsByProvinceId`, `municipalitiesByDistrictId`, `municipalitiesByProvinceId`, and `localitiesByMunicipalityId` eliminate linear scans on filtered lookups.
2. **Cached Frozen `Ward` Arrays:** `wardCacheByMunicipality` builds and freezes each municipality's wards once on first access, eliminating repeated object allocations.
3. **Pre-Normalized Search Index:** `INDEXED_ENTRIES` normalizes (`NFC`, trim, lowercase) all candidate strings once at module load instead of ~3,400 normalizations per `searchLocations` call.
