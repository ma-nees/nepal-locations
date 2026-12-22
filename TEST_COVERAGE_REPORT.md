# Test Coverage Report — `nepal-locations`

**Runner:** Vitest `v3.2.7` + `@vitest/coverage-v8@3.2.7`  
**Result:** **4/4 test files, 34/34 tests passed**

---

## Coverage Breakdown (`npm run test:coverage`)

| File | % Stmts | % Branch | % Funcs | % Lines | Notes |
| :--- | ---: | ---: | ---: | ---: | :--- |
| **All files** | **84.84** | **82.33** | **100** | **84.84** | `src/index.ts`, `country.ts`, `district.ts`, `province.ts`, `normalize.ts` at 100% Stmts |
| `src/index.ts` | 100.00 | 100.00 | 100.00 | 100.00 | — |
| `src/address-model.ts` | 89.29 | 84.04 | 100.00 | 89.29 | Remaining uncovered lines are rare defensive mismatch branches |
| `src/services/country.ts` | 100.00 | 100.00 | 100.00 | 100.00 | — |
| `src/services/district.ts` | 100.00 | 87.09 | 100.00 | 100.00 | — |
| `src/services/locality.ts` | 91.11 | 85.71 | 100.00 | 91.11 | — |
| `src/services/municipality.ts` | 89.02 | 82.92 | 100.00 | 89.02 | — |
| `src/services/province.ts` | 100.00 | 91.66 | 100.00 | 100.00 | — |
| `src/services/search.ts` | 98.25 | 82.81 | 100.00 | 98.25 | — |
| `src/services/ward.ts` | 94.73 | 89.74 | 100.00 | 94.73 | — |
| `src/utils/normalize.ts` | 100.00 | 84.37 | 100.00 | 100.00 | — |
| `src/utils/validate.ts` | 69.43 | 68.81 | 100.00 | 69.43 | Uncovered lines are synthetic error branches for malformed JSON bundles |

---

## Test Suites Executed
- [tests/nepal-location.test.ts](file:///E:/location%20API/tests/nepal-location.test.ts): `14` tests (hierarchy, immutability, coordinates, pagination, address validation, legacy district aliases)
- [tests/search.test.ts](file:///E:/location%20API/tests/search.test.ts): `8` tests (EN, नेपाली, Romanized aliases, NFD/NFC Unicode, deduplication, large results)
- [tests/reverse-geocode.test.ts](file:///E:/location%20API/tests/reverse-geocode.test.ts): `7` tests (exact, नेपाली, province/district/municipality/locality ambiguity, per-level methods & confidence, malformed/nullish inputs)
- [tests/validation.test.ts](file:///E:/location%20API/tests/validation.test.ts): `5` tests (dataset integrity, warning categories, synthetic error detection)
