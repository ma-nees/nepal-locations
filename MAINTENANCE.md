<div align="center">

# 🛠️ Long-Term Maintenance Strategy

How **`nepal-locations`** stays accurate as Nepal's administrative divisions and locality data evolve.

[![SemVer](https://img.shields.io/badge/Policy-Semantic_Versioning-3B82F6?style=for-the-badge)](https://semver.org/)
[![Data Verification](https://img.shields.io/badge/Data-Source_Verified-10B981?style=for-the-badge)](./src/data/metadata.json)

</div>

---

## 🎯 Core Principles

| Principle | Standard |
| :--- | :--- |
| **Authoritative Administrative Data** | Provinces, districts, local levels, and ward counts must match official Government of Nepal publications. |
| **Strict Locality Separation** | Informal localities (toles, chowks, villages, settlements, landmarks) live exclusively in `src/data/localities.json` with `verificationStatus` and `source`. |
| **No Unverified Auto-Publish** | Every dataset PR requires maintainer review, source verification, and passing `npm run validate:data`. |
| **Never Fabricate Data** | Unknown Nepali names, postal codes, or coordinates remain omitted rather than guessed. |

---

## 🔄 Change Workflows

### 1. Administrative Boundary, Province, District, Municipality & Ward Changes
1. **Trigger:** Nepal Gazette notice, Ministry of Federal Affairs and General Administration (MoFAGA), National Statistics Office (NSO), or Election Commission Nepal update.
2. **ID Stability Rule:** Never reuse an existing ID for a different entity. Document splits/mergers in [CHANGELOG.md](./CHANGELOG.md) and update `src/data/metadata.json`.
3. **Ward Updates:** Update `wardCount` in `src/data/municipalities.json`, `totalWards` in `src/data/country.json`, `counts.wards` in `src/data/metadata.json`, and `EXPECTED_COUNTS` in `src/utils/validate.ts` when officially gazetted.
4. **Name Corrections (EN / नेपाली):** Cross-check against MoFAGA (`sthaniya.gov.np`) and NSO records, and add regression tests in `tests/`.

### 2. Locality Dataset Updates (`src/data/localities.json`)
1. Submit via [Data Correction Template](./.github/ISSUE_TEMPLATE/data_correction.md) or Pull Request.
2. Include `id` (`NP-LOC-XXXX`), `name`, `type`, `municipalityId`, `districtId`, `provinceId`, `verificationStatus`, and `source`.
3. Unverified submissions remain `"verificationStatus": "unverified"` until cross-checked against Nepal Postal Service, local government portals, or authoritative GIS records.

---

## ✅ Source Verification Requirements

Every administrative PR must include:
- **Primary Source Citation:** MoFAGA, NSO, Election Commission Nepal, or Nepal Gazette.
- **Verification Date:** Updated `lastVerified` (`YYYY-MM-DD`) in `src/data/metadata.json`.
- **Passing Automated Checks:**
  ```bash
  npm run validate:data
  npm run typecheck
  npm run lint
  npm run test:run
  npm run build
  ```

---

## 📦 Versioning & Schedule

| Change Type | SemVer Bump | Example |
| :--- | :--- | :--- |
| Spelling fixes, missing `nameNp`, postal codes, coordinates, verified localities | **Patch** (`1.0.x`) | Adding `nameNp` to `localities.json` |
| New local levels, ward count updates, optional API filters or exports | **Minor** (`1.x.0`) | Adding a newly gazetted municipality |
| Breaking API signature changes, removed exports, or ID format changes | **Major** (`x.0.0`) | Renaming public functions or changing IDs |

- **Weekly:** Dependabot checks `npm` devDependencies and `github-actions` via [.github/dependabot.yml](./.github/dependabot.yml).
- **Quarterly:** Maintainer reviews MoFAGA / NSO announcements, open data-correction issues, and `localities.json` verification backlog.
- **Event-Driven:** Immediate patch/minor release whenever the Government of Nepal gazettes administrative changes.

---

## 🚀 Release Checklist

1. Update `src/data/metadata.json` (`lastVerified` and `counts` if changed).
2. Update [CHANGELOG.md](./CHANGELOG.md) with version, date, and source notes.
3. Bump `version` in `package.json` and `package-lock.json`.
4. Run full verification (`validate:data`, `typecheck`, `lint`, `test:run`, `build`, `npm pack --dry-run`).
5. Tag (`vX.Y.Z`), push to `main`, and publish to npm (`npm publish --access public` with 2FA) or via GitHub Release.
