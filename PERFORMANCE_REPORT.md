# Performance Report — `nepal-locations`

**Environment:** Node.js `v22.13.1`  
**Config:** `warmup=200`, `samples=20` (`scripts/benchmark.ts`)  
**Dataset:** `7` provinces, `77` districts, `753` municipalities, `6,743` wards, `87` localities

---

## Reproducible Benchmark Results (`npm run benchmark`)

| Operation | Iterations | Median | p95 | Min | Max | Throughput |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `getProvinces()` | 50,000 | 3.34 ms | 6.82 ms | 1.95 ms | 11.20 ms | **14,982,171 ops/s** |
| `getProvinceById('NP-P3')` | 50,000 | 6.93 ms | 11.77 ms | 5.51 ms | 13.26 ms | **7,218,549 ops/s** |
| `getDistrictById('NP-D27')` | 50,000 | 7.20 ms | 11.16 ms | 5.60 ms | 14.94 ms | **6,940,492 ops/s** |
| `getDistricts({ provinceId })` | 20,000 | 4.00 ms | 6.59 ms | 2.94 ms | 10.08 ms | **4,995,255 ops/s** |
| `getMunicipalityById('NP-M2701')` | 50,000 | 8.51 ms | 12.03 ms | 5.08 ms | 12.40 ms | **5,872,680 ops/s** |
| `getMunicipalities({ districtId })` | 20,000 | 4.37 ms | 6.67 ms | 3.15 ms | 8.14 ms | **4,581,062 ops/s** |
| `getWards({ municipalityId })` | 20,000 | 9.92 ms | 14.05 ms | 8.02 ms | 22.78 ms | **2,016,759 ops/s** |
| `getLocalities({ municipalityId })` | 20,000 | 3.09 ms | 5.19 ms | 2.95 ms | 10.29 ms | **6,472,282 ops/s** |
| `searchLocations('Bhairahawa')` | 5,000 | 1023.73 ms | 3175.98 ms | 992.33 ms | 3235.52 ms | **4,884 ops/s** |
| `searchLocations('पोखरा')` | 5,000 | 1139.41 ms | 2535.44 ms | 1122.55 ms | 2538.96 ms | **4,388 ops/s** |
| `validateAddress(valid)` | 10,000 | 3085.59 ms | 11151.09 ms | 1152.71 ms | 11261.50 ms | **3,241 ops/s** |
| `matchReverseGeocodeDetailed()` | 5,000 | 262.01 ms | 288.76 ms | 254.66 ms | 385.13 ms | **19,083 ops/s** |

**Heap Delta:** `-0.08 MB` across all benchmark suites (after GC).
