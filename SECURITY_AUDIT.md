# Security Audit — `nepal-locations`

**Date:** 2026-12-22  
**Branch:** `chore/release-1.0.0` (base `main`: `c77cacc`)

---

## 1. Dependency & Supply-Chain Security
- **Runtime Dependencies:** `0` (`dependencies` omitted in `package.json`).
- **Vulnerability Scan (`npm audit --omit=dev`):** `0 vulnerabilities`.
- **Tarball Contents (`npm pack --dry-run`):** `48` files (`dist/`, `README.md`, `LICENSE`, `CHANGELOG.md`, `package.json`). Zero `.env`, secrets, credentials, `src/`, `tests/`, or `scripts/`.

## 2. Code & Input Safety
- **No Code Execution:** Zero `eval`, `Function`, `child_process`, or dynamic `require` in `src/`.
- **Offline-First:** Zero `fetch`, `http`, or network calls in `src/`.
- **Input Validation & Prototype Safety:**
  - All string lookup/search functions check `typeof x !== "string"` before calling `.trim()` / `.normalize()`.
  - `validateAddress` and `matchReverseGeocodeDetailed` check `typeof input === "object"` and safely ignore missing/non-string properties.
  - `applyPagination` and `paginate` sanitize `NaN`, `Infinity`, negative numbers, and floats.
- **ReDoS Check:** Regexes in `src/` are simple anchored patterns (`/^NP-P[1-7]$/`, `/^\d{5}$/`, `/^(.+)-W(\d{2})$/i`, `/[^a-z0-9]/g`) with no nested quantifiers.

## 3. GitHub Actions & Publishing Security
- **SHA-Pinned Actions:** `actions/checkout` (`11bd71901bbe5b1630ceea73d27597364c9af683`) and `actions/setup-node` (`49933ea5288caeca8642d1e84afbd3f7d6820020`) pinned in `.github/workflows/ci.yml` and `.github/workflows/publish.yml`.
- **Least-Privilege Permissions:** `contents: read` in `ci.yml`; `contents: read` + `id-token: write` in `publish.yml`.
- **Trusted Publishing:** `publish.yml` uses npm Trusted Publishing (OIDC) without long-lived `NPM_TOKEN` secrets, plus tag/version and duplicate-version checks.
- **Responsible Disclosure:** Documented in [SECURITY.md](./SECURITY.md).
