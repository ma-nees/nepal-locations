# Engineering Excellence Roadmap & Gap Analysis — `nepal-locations`

**Branch:** `chore/release-1.0.0` (base `main`: `c77cacc`)  
**Target:** `1.0.0` (first public npm release)

---

## 1. Gap Analysis

### Existing Strengths
- Zero runtime dependencies; offline-first TypeScript SDK with ESM, CommonJS, and `.d.ts`/`.d.cts` outputs.
- Authoritative administrative dataset (`1` country, `7` provinces, `77` districts with ecological belts & 5-digit postal codes, `753` local levels, `6,743` wards).
- Pre-indexed lookups (`Map` indexes) and pre-indexed search candidates (`4,925 ops/s` EN, `4,026 ops/s` NP).
- Runtime immutability via `deepFreeze` and cached frozen `Ward` / `SearchResultItem` records.
- Ambiguity-aware `matchReverseGeocodeDetailed` and `validateCoordinates` with `NEPAL_APPROXIMATE_BOUNDS`.

### Confirmed Defects & Remaining Gaps
1. **Pagination Edge-Case Handling (`src/utils/normalize.ts`):** `applyPagination` and `paginate` did not guard against `NaN`, `Infinity`, or fractional `limit`/`offset` values (`Math.max(0, NaN)` evaluates to `NaN`).
2. **Validation Branch Test Coverage (`tests/validation.test.ts`):** Newly added validation rules in `src/utils/validate.ts` (invalid locality type, invalid locality postal code, invalid locality coordinates, missing provenance, duplicate province name, missing headquarters) lacked unit tests.
3. **Documentation Gaps (`README.md`):** Needed explicit sections for **Immutability** and **Performance** backed by reproducible `npm run benchmark` measurements.
4. **Formal Audit Deliverables:** Needed `API_COMPATIBILITY_REPORT.md`, `SECURITY_AUDIT.md`, `PERFORMANCE_REPORT.md`, and `RELEASE_READINESS_REPORT.md`.
5. **Unverified Assumptions:**
   - Node.js `18` and `20` are configured in `.github/workflows/ci.yml` but not locally installed (only Node.js `v22.13.1` is locally executed).
   - `86` of `87` curated localities in `src/data/localities.json` lack verified Devanagari `nameNp` translations (intentionally preserved as `MISSING_LOCALITY_NEPALI_NAME` warnings rather than fabricated).

---

## 2. Priorities & Acceptance Criteria

| Priority | Workstream | Acceptance Criteria |
| :--- | :--- | :--- |
| **P0** | Pagination & Input Hardening | `NaN`/`Infinity`/float `limit` and `offset` safely default without returning unexpected slices. |
| **P0** | Validation & Edge-Case Tests | All `validate.ts` error/warning branches covered and passing in `npm run test:coverage`. |
| **P1** | Documentation Accuracy | `README.md` includes verified Immutability & Performance sections matching `scripts/benchmark.ts`. |
| **P1** | Engineering Reports | All 6 required `.md` deliverables present, evidence-backed, and consistent with observed tool output. |
| **P1** | Full Quality Gates | `validate:data`, `typecheck`, `lint`, `test:coverage`, `build`, `npm pack --dry-run`, and ESM/CJS/TS consumer checks all pass. |
