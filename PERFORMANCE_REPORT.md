# Performance Report — `nepal-locations`

**Environment:** Node.js `v22.13.1`  
**Config:** `warmup=200`, `samples=20` (`scripts/benchmark.ts`)  
**Dataset:** `7` provinces, `77` districts, `753` municipalities, `6,743` wards, `87` localities

---

## Reproducible Benchmark Results (`npm run benchmark`)

| Operation | Iterations | Median | p95 | Min | Max | Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `getProvinces()` | 50,000 | 7.37 ms | 25.51 ms | 6.08 ms | 42.45 ms | **6,786,563 ops/s** |
| `getProvinceById('NP-P3')` | 50,000 | 39.29 ms | 54.67 ms | 20.31 ms | 64.31 ms | **1,272,666 ops/s** |
| `getDistrictById('NP-D27')` | 50,000 | 11.22 ms | 64.64 ms | 9.43 ms | 112.33 ms | **4,456,050 ops/s** |
| `getDistricts({ provinceId })` | 20,000 | 5.45 ms | 10.58 ms | 3.62 ms | 13.66 ms | **3,670,937 ops/s** |
| `getMunicipalityById('NP-M2701')` | 50,000 | 7.52 ms | 11.33 ms | 4.86 ms | 16.87 ms | **6,648,141 ops/s** |
| `getMunicipalities({ districtId })` | 20,000 | 3.95 ms | 5.86 ms | 3.38 ms | 9.75 ms | **5,059,577 ops/s** |
| `getWards({ municipalityId })` | 20,000 | 13.68 ms | 16.01 ms | 10.72 ms | 25.00 ms | **1,461,913 ops/s** |
| `getLocalities({ municipalityId })` | 20,000 | 5.28 ms | 7.23 ms | 3.76 ms | 13.69 ms | **3,784,868 ops/s** |
| `searchLocations('Bhairahawa')` | 5,000 | 1201.19 ms | 2533.78 ms | 999.58 ms | 3464.11 ms | **4,163 ops/s** |
| `searchLocations('पोखरा')` | 5,000 | 1136.29 ms | 3014.66 ms | 1111.06 ms | 3260.66 ms | **4,400 ops/s** |
| `validateAddress(valid)` | 10,000 | 1205.50 ms | 3081.87 ms | 1192.24 ms | 3108.60 ms | **8,295 ops/s** |
| `matchReverseGeocodeDetailed()` | 5,000 | 293.44 ms | 307.22 ms | 285.58 ms | 2034.03 ms | **17,039 ops/s** |

**Heap Delta:** `1.50 MB` across all benchmark suites.
