# Release Readiness Report — `nepal-locations@1.0.0`

**Date:** 2026-12-23  
**Documentation Branch:** `docs/reconcile-v1.0.0-reports`  
**Verified `main` & `v1.0.0` Tag SHA:** `9475502f3041e2d53e2b68cf646e65570a79a611`  
**Package Version:** `1.0.0` (first public npm release)

---

## 1. Local Verification Summary (Node.js `v22.13.1`)

| Command / Gate | Result | Observed Output |
| :--- | :--- | :--- |
| `npm run validate:data` | **PASS** | `7` provinces, `77` districts, `753` local levels, `6,743` wards, `87` localities (`0` errors, `172` warnings: `86` `MISSING_LOCALITY_NEPALI_NAME` + `86` `UNVERIFIED_LOCALITY`, `94` info notices) |
| `npm run typecheck` | **PASS** | `0` TypeScript errors (`strict: true`, `noUncheckedIndexedAccess: true`) |
| `npm run lint` | **PASS** | `0` ESLint errors |
| `npm run test:coverage` | **PASS** | `4/4` files, **34/34 tests passed** (`85.06%` Stmts/Lines, `82.69%` Branch, `100%` Funcs) |
| `npm run benchmark` | **PASS** | `samples=20`, `warmup=200`, `1.08 MB` heap delta (`searchLocations('Bhairahawa')`: `4,975 ops/s`; `matchReverseGeocodeDetailed()`: `17,007 ops/s`) |
| `npm run build` | **PASS** | ESM + CJS + `.d.ts` + `.d.cts` built with `0` errors and `0` warnings |
| `npm run test:consumers` | **PASS** | `ESM consumer test PASSED`, `CJS consumer test PASSED`, `TypeScript NodeNext consumer test PASSED` (zero runtime dependencies verified) |
| `npm pack --dry-run` | **PASS** | `nepal-locations-1.0.0.tgz` (`97.8 kB` packed, `831.0 kB` unpacked, `48` files, sha512 `+B9K+LfMwTma1[...]qfjLv8fYEWfqw==`) |
| `npm audit --omit=dev` | **PASS** | `found 0 vulnerabilities` |

---

## 2. GitHub Actions CI Verification (`9475502f3041e2d53e2b68cf646e65570a79a611`)

- **Workflow Run:** https://github.com/ma-nees/nepal-locations/actions/runs/51137163675 (**`completed` — `success`**)
- **`verify (18)`:** `completed` — **`success`** (https://github.com/ma-nees/nepal-locations/actions/runs/51137163675/job/157922946231)
- **`verify (20)`:** `completed` — **`success`** (https://github.com/ma-nees/nepal-locations/actions/runs/51137163675/job/157922945468)
- **`verify (22)`:** `completed` — **`success`** (https://github.com/ma-nees/nepal-locations/actions/runs/51137163675/job/157922946195)

---

## 3. Publishing & External Configuration Status
- **npm Registry Availability:** `npm view nepal-locations` → `404 Not Found` (package name `nepal-locations` is available); `npm whoami` → `manish_sahani`.
- **npm Trusted Publishing (OIDC):** **PENDING / UNVERIFIED EXTERNALLY** — [.github/workflows/publish.yml](./.github/workflows/publish.yml) is configured for OIDC (`id-token: write`, Node `22.14.0`, `npm >= 11.5.1`), but the Trusted Publisher entry on `npmjs.com` for `ma-nees/nepal-locations` cannot be verified from this environment and must be configured/confirmed in npm package settings (or publish manually via `npm publish --access public` with your 2FA OTP).
