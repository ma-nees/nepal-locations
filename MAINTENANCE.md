# Long-Term Maintenance Strategy (`nepal-locations`)

This document defines how `nepal-locations` stays accurate as Nepal's administrative divisions and locality data evolve.

---

## 1. Core Principles

1. **Authoritative Administrative Data:** All provinces, districts, local levels, and ward counts (`src/data/provinces.json`, `districts.json`, `municipalities.json`) must match official Government of Nepal publications.
2. **Strict Separation of Localities:** Informal localities (toles, chowks, villages, settlements, landmarks) live exclusively in `src/data/localities.json` with explicit `verificationStatus` and `source` fields.
3. **No Automatic Publication of Unverified Data:** Every dataset PR requires maintainer review, source verification, and passing validation (`npm run validate:data`).
4. **Never Fabricate Missing Data:** Unknown Nepali names, postal codes, or coordinates remain omitted rather than guessed.

---

## 2. Change Workflows

### Administrative Boundary, Province, District, Municipality & Ward Changes
1. **Trigger:** Nepal Gazette notice, Ministry of Federal Affairs and General Administration (MoFAGA) update, National Statistics Office (NSO) update, or Election Commission Nepal publication.
2. **ID Stability Rule:**
   - Never reuse an existing ID for a different entity.
   - If a local level is split or merged, document the change in `CHANGELOG.md` and update `metadata.json` (`lastVerified`, `counts`, `sources`).
3. **Ward Changes:**
   - Update `wardCount` on the affected municipality in `src/data/municipalities.json`, `totalWards` in `src/data/country.json`, and `counts.wards` in `src/data/metadata.json`.
   - Update `src/utils/validate.ts` `EXPECTED_COUNTS` only when backed by an official Gazette/MoFAGA change.
4. **Name Corrections (English / Nepali):**
   - Cross-check official Nepali (Devanagari) and English spellings against MoFAGA (`sthaniya.gov.np`) and NSO records.
   - Add regression tests in `tests/` for corrected spellings.

### Locality Dataset Updates (`src/data/localities.json`)
1. Contributors submit localities via [data_correction.md](./.github/ISSUE_TEMPLATE/data_correction.md) or a Pull Request.
2. Required fields: `id` (`NP-LOC-XXXX`), `name`, `type`, `municipalityId`, `districtId`, `provinceId`, `verificationStatus`, and `source`.
3. Unverified community submissions must be marked `"verificationStatus": "unverified"` until cross-checked against Nepal Postal Service, local government portals, or authoritative GIS records.

---

## 3. Source Verification Requirements

Every administrative PR must include:
- **Primary Source Link / Citation:** MoFAGA, NSO, Election Commission Nepal, or Nepal Gazette.
- **Verification Date:** Updated `lastVerified` (`YYYY-MM-DD`) in `src/data/metadata.json`.
- **Automated Checks:**
  ```bash
  npm run validate:data
  npm run typecheck
  npm run lint
  npm run test:run
  npm run build
  ```

---

## 4. Dataset Versioning & SemVer Policy

`nepal-locations` follows [Semantic Versioning](https://semver.org/):

| Change Type | SemVer Bump | Example |
| :--- | :--- | :--- |
| Spelling fixes, missing `nameNp`, postal codes, coordinates, new verified localities | **Patch** (`1.0.x`) | Adding `nameNp` to `localities.json` |
| New local levels, ward count updates, new optional API filters or exports | **Minor** (`1.x.0`) | Adding a newly gazetted municipality |
| Breaking API signature changes, removed exports, or ID format changes | **Major** (`x.0.0`) | Renaming public functions or changing IDs |

---

## 5. Practical Maintenance Schedule

- **Monthly (Automated):** Dependabot checks `npm` devDependencies and `github-actions` weekly via [.github/dependabot.yml](./.github/dependabot.yml).
- **Quarterly:** Maintainer reviews MoFAGA / NSO announcements, open data-correction issues, and `localities.json` verification backlog.
- **Ad-hoc (Event-Driven):** Immediate patch/minor release whenever the Government of Nepal gazettes administrative boundary, classification, or name changes.

---

## 6. Release & Changelog Workflow

1. Update `src/data/metadata.json` (`lastVerified` and `counts` if changed).
2. Update `CHANGELOG.md` under a new version heading with date and source notes.
3. Bump `version` in `package.json` and `package-lock.json`.
4. Run full verification (`npm run validate:data && npm run typecheck && npm run lint && npm run test:run && npm run build && npm pack --dry-run`).
5. Tag (`vX.Y.Z`), push to `main`, and publish to npm (`npm publish --access public` with 2FA) or via GitHub Release.
