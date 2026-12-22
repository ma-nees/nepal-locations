# Release Readiness Report — `nepal-locations`

**Date:** 2026-12-22  
**Branch:** `chore/release-1.0.0` (base `main`: `c77cacc`)  
**Package Version:** `1.0.0` (first public npm release)

---

## 1. Quality Gates Summary

| Gate | Result | Details |
| :--- | :--- | :--- |
| `npm run validate:data` | **PASS** | `7` provinces, `77` districts, `753` local levels, `6,743` wards, `87` localities (`0` errors, `172` warnings: `86` `MISSING_LOCALITY_NEPALI_NAME` + `86` `UNVERIFIED_LOCALITY`, `94` info notices) |
| `npm run typecheck` | **PASS** | `0` TypeScript errors (`strict: true`, `noUncheckedIndexedAccess: true`) |
| `npm run lint` | **PASS** | `0` ESLint errors |
| `npm run test:coverage` | **PASS** | `4/4` files, **34/34 tests passing** (`84.84%` Stmts/Lines, `82.33%` Branch, `100%` Funcs) |
| `npm run benchmark` | **PASS** | Median & `p95` ops/s recorded (`samples=20`, `warmup=200`, `1.50 MB` heap delta) |
| `npm run build` | **PASS** | ESM + CJS + `.d.ts` + `.d.cts` built with `0` warnings |
| `npm pack --dry-run` | **PASS** | `97.4 kB` packed, `829.3 kB` unpacked, `48` files |
| Clean Consumer Test (`sample-app`) | **PASS** | `ESM smoke test PASSED!`, `CJS smoke test PASSED!`, `tsc -p tsconfig.nodenext.json` (`0` errors) |
| `npm audit --omit=dev` | **PASS** | `0` vulnerabilities |

---

## 2. Verification & External Configuration Status
- **Locally Verified:** Node.js `v22.13.1` (all tests, build, benchmarks, and ESM/CJS/TS consumer checks).
- **CI Matrix:** GitHub Actions CI (`Node 18, 20, 22`) passed on `main` (`c77cacc`, run `51131334424`).
- **External Setup Required for Publishing:** npm Trusted Publishing (OIDC) in `.github/workflows/publish.yml` requires configuring the Trusted Publisher on `npmjs.com` for `ma-nees/nepal-locations`.
