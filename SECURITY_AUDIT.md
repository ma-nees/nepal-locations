# Security Audit — `nepal-locations@1.0.0`

**Date:** 2026-12-23  
**Documentation Branch:** `docs/reconcile-v1.0.0-reports`  
**Audited `main` & `v1.0.0` Tag SHA:** `9475502f3041e2d53e2b68cf646e65570a79a611`

---

## 1. Dependency & Supply-Chain Security
- **Runtime Dependencies:** `0` (`dependencies` omitted in `package.json`; verified by `npm run test:consumers` asserting `node_modules` contains only `nepal-locations`).
- **Vulnerability Scan (`npm audit --omit=dev`):** **Passed** — `found 0 vulnerabilities`.
- **Tarball Contents (`npm pack --dry-run`):** `48` files (`dist/`, `README.md`, `LICENSE`, `CHANGELOG.md`, `package.json`; `97.8 kB` packed, `831.0 kB` unpacked). Zero `.env`, secrets, credentials, `src/`, `tests/`, or `scripts/`.

---

## 2. Source Code & Input Safety
- **Static Pattern Scan (`Select-String` across `src/**/*.ts`):** `0` matches for `eval(`, `new Function`, `child_process`, `fetch(`, `http.`, `https.`, `NPM_TOKEN`, `SECRET`, or `PASSWORD`.
- **Offline-First:** Zero network calls in `src/`.
- **Input Validation & Prototype Safety:**
  - String lookups/search guard with `typeof x !== "string"` before calling `.trim()` / `.normalize()`.
  - `validateAddress` and `matchReverseGeocodeDetailed` guard `typeof input === "object"` and safely ignore missing/non-string properties.
  - `applyPagination` and `paginate` sanitize `NaN`, `Infinity`, negative numbers, and fractional numbers (`safeOffset`, `safeLimit`).
  - `validateCoordinates` validates `options.bounds` for finite numbers, global range limits (`[-90, 90]`, `[-180, 180]`), and `min <= max`.
- **ReDoS Check:** Regexes in `src/` are simple anchored patterns (`/^NP-P[1-7]$/`, `/^\d{5}$/`, `/^(.+)-W(\d{2})$/i`, `/[^a-z0-9]/g`) with no nested quantifiers.

---

## 3. GitHub Actions & Publishing Security
- **SHA-Pinned Actions:** `actions/checkout` (`11bd71901bbe5b1630ceea73d27597364c9af683`) and `actions/setup-node` (`49933ea5288caeca8642d1e84afbd3f7d6820020`) pinned in `.github/workflows/ci.yml` and `.github/workflows/publish.yml`.
- **Least-Privilege Permissions:** `contents: read` in `ci.yml`; `contents: read` + `id-token: write` in `publish.yml`.
- **Publishing Safeguards (`publish.yml`):** Verifies `GITHUB_REF_NAME` tag matches `package.json` `version` and aborts if `nepal-locations@${PKG_VERSION}` already exists on npm.
- **OIDC Trusted Publishing Status:** **PENDING / UNVERIFIED EXTERNALLY** — Trusted Publisher configuration on `npmjs.com` for `ma-nees/nepal-locations` has not been verified externally.
- **Responsible Disclosure:** Documented in [SECURITY.md](./SECURITY.md).
