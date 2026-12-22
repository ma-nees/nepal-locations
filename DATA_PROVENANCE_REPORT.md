# Data Provenance Report — `nepal-locations`

**Audit Date:** 2026-12-22  
**Scope:** All `87` records in `src/data/localities.json` and official administrative datasets (`country.json`, `provinces.json`, `districts.json`, `municipalities.json`).

---

## 1. Distinction of Data Tiers

1. **Official Administrative Data (`country.json`, `provinces.json`, `districts.json`, `municipalities.json`):**
   - `1` Country, `7` Provinces, `77` Districts, `753` Local Levels, `6,743` Wards.
   - **Sources:** Ministry of Federal Affairs and General Administration (MoFAGA, `https://sthaniya.gov.np`), National Statistics Office (NSO / CBS Nepal), and General Post Office (GPO, `https://gpo.gov.np`) for 5-digit district postal codes.
   - **Status:** Officially verified.

2. **Independently Verified Locality Record (`1` of `87`):**
   - `NP-LOC-0087`: **Bhairahawa** (`भैरहवा`) in Siddharthanagar Municipality, Rupandehi (`NP-D49`).
   - **Status:** `verificationStatus: "verified"`, `postalCode: "32900"`, `sourceUrl: "https://www.siddharthanagarmun.gov.np/"`, `verificationMethod: "postal-and-municipal-registry"`, `confidence: "high"`, `verificationDate: "2026-12-22"`.

3. **Curated, Not Independently Verified Locality Records (`86` of `87`):**
   - `NP-LOC-0001`–`NP-LOC-0086`: Well-known urban toles, chowks, and landmarks across 14 major cities/municipalities.
   - **Status:** Marked `verificationStatus: "unverified"` (`UNVERIFIED_LOCALITY` + `MISSING_LOCALITY_NEPALI_NAME` warnings intentionally preserved), `verificationMethod: "curated-urban-registry"`, `confidence: "medium"`, `verificationDate: "2026-12-22"`.
   - **Unresolved Information (Not Fabricated):**
     - `nameNp`, `wardNumber`, `coordinates`, and `postalCode` remain omitted until independently verified.

---

## 2. Review Summary of All 87 Locality Records

| ID Range | Municipality | Count | Type(s) | Status | Confidence | Missing Optional Fields |
| :--- | :--- | ---: | :--- | :--- | :--- | :--- |
| `NP-LOC-0001` – `0017` | Kathmandu Metropolitan City | 17 | `tole`, `landmark` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0018` – `0029` | Lalitpur Metropolitan City | 12 | `tole`, `landmark` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0030` – `0036` | Bhaktapur Municipality | 7 | `tole` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0037` – `0041` | Madhyapur Thimi Municipality | 5 | `tole` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0042` – `0046` | Budhanilkantha Municipality | 5 | `tole` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0047` – `0051` | Tokha Municipality | 5 | `tole` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0052` – `0059` | Pokhara Metropolitan City | 8 | `tole`, `chowk` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0060` – `0064` | Biratnagar Metropolitan City | 5 | `tole`, `chowk` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0065` – `0068` | Bharatpur Metropolitan City | 4 | `tole`, `chowk` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0069` – `0072` | Birgunj Metropolitan City | 4 | `tole` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0073` – `0075` | Janakpurdham Sub-Metropolitan City | 3 | `chowk`, `landmark` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0076` – `0079` | Butwal Sub-Metropolitan City | 4 | `tole`, `chowk` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0080` – `0083` | Dharan Sub-Metropolitan City | 4 | `tole`, `chowk` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0084` – `0086` | Itahari Sub-Metropolitan City | 3 | `tole`, `chowk` | `unverified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0087` | Siddharthanagar Municipality (`Bhairahawa`) | 1 | `town` | `verified` | `high` | `wardNumber`, `coordinates` |
