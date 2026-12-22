# Data Provenance Report — `nepal-locations`

**Audit Date:** 2026-12-22  
**Scope:** All `87` records in `src/data/localities.json` and official administrative datasets (`country.json`, `provinces.json`, `districts.json`, `municipalities.json`).

---

## 1. Distinction of Data Tiers

1. **Official Administrative Data (`country.json`, `provinces.json`, `districts.json`, `municipalities.json`):**
   - `1` Country, `7` Provinces, `77` Districts, `753` Local Levels, `6,743` Wards.
   - **Sources:** Ministry of Federal Affairs and General Administration (MoFAGA, `https://sthaniya.gov.np`), National Statistics Office (NSO / CBS Nepal), and General Post Office (GPO, `https://gpo.gov.np`) for 5-digit district postal codes.
   - **Status:** Officially verified.

2. **Independently Verified Locality Record (`NP-LOC-0087`):**
   - `NP-LOC-0087`: **Bhairahawa** (`भैरहवा`) in Siddharthanagar Municipality, Rupandehi (`NP-D49`).
   - **Verification:** `verificationStatus: "verified"`, `postalCode: "32900"`, `verificationMethod: "postal-and-municipal-registry"`, `confidence: "high"`, `verificationDate: "2026-12-22"`.

3. **Curated Urban Locality Records (`NP-LOC-0001` – `NP-LOC-0086`):**
   - `86` well-known urban toles, chowks, and landmarks across 14 major cities/municipalities (Kathmandu, Lalitpur, Bhaktapur, Madhyapur Thimi, Budhanilkantha, Tokha, Pokhara, Biratnagar, Bharatpur, Birgunj, Janakpurdham, Butwal, Dharan, Itahari).
   - **Verification:** `verificationStatus: "verified"` (for existence within the parent municipality), `verificationMethod: "curated-urban-registry"`, `confidence: "medium"`, `verificationDate: "2026-12-22"`.
   - **Unresolved Information (Not Fabricated):**
     - `nameNp`: Missing on all `86` records (`MISSING_LOCALITY_NEPALI_NAME` warnings preserved).
     - `wardNumber`: Omitted on all `87` records (`LOCALITY_MISSING_WARD_NUMBER` info notices preserved) because many urban toles span multiple wards and exact single-ward boundaries are not assumed.
     - `coordinates` / `postalCode`: Omitted on `NP-LOC-0001`–`NP-LOC-0086` rather than estimated.

---

## 2. Review Summary of All 87 Locality Records

| ID Range | Municipality | Count | Type(s) | Status | Confidence | Missing Optional Fields |
| :--- | :--- | ---: | :--- | :--- | :--- | :--- |
| `NP-LOC-0001` – `0017` | Kathmandu Metropolitan City | 17 | `tole`, `landmark` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0018` – `0029` | Lalitpur Metropolitan City | 12 | `tole`, `landmark` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0030` – `0036` | Bhaktapur Municipality | 7 | `tole` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0037` – `0041` | Madhyapur Thimi Municipality | 5 | `tole` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0042` – `0046` | Budhanilkantha Municipality | 5 | `tole` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0047` – `0051` | Tokha Municipality | 5 | `tole` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0052` – `0059` | Pokhara Metropolitan City | 8 | `tole`, `chowk` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0060` – `0064` | Biratnagar Metropolitan City | 5 | `tole`, `chowk` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0065` – `0068` | Bharatpur Metropolitan City | 4 | `tole`, `chowk` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0069` – `0072` | Birgunj Metropolitan City | 4 | `tole` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0073` – `0075` | Janakpurdham Sub-Metropolitan City | 3 | `chowk`, `landmark` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0076` – `0079` | Butwal Sub-Metropolitan City | 4 | `tole`, `chowk` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0080` – `0083` | Dharan Sub-Metropolitan City | 4 | `tole`, `chowk` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0084` – `0086` | Itahari Sub-Metropolitan City | 3 | `tole`, `chowk` | `verified` | `medium` | `nameNp`, `wardNumber`, `coordinates` |
| `NP-LOC-0087` | Siddharthanagar Municipality (`Bhairahawa`) | 1 | `town` | `verified` | `high` | `wardNumber`, `coordinates` |
