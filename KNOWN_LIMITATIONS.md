# Known Limitations — `nepal-locations`

1. **Curated Locality Coverage (`src/data/localities.json`):**
   - Contains `87` curated urban toles, chowks, towns, and landmarks across `15` municipalities; it is not an exhaustive directory of every village or rural settlement in Nepal.
   - `86` of `87` localities currently have English names only (`MISSING_LOCALITY_NEPALI_NAME` warnings). Devanagari names are not fabricated where unverified.
   - `wardNumber` is omitted on all `87` localities (`LOCALITY_MISSING_WARD_NUMBER` info notices) because many urban toles span multiple wards.
2. **Coordinate Boundary Validation (`NEPAL_APPROXIMATE_BOUNDS`):**
   - `NEPAL_APPROXIMATE_BOUNDS` (`26.347..30.447`, `80.058..88.201`) is a rectangular WGS84 bounding envelope, **not** the exact political border polygon of Nepal. Coordinates in border-adjacent regions of India or China may fall inside the rectangle while being outside Nepal.
3. **Postal Codes:**
   - All `77` districts include verified 5-digit District Post Office (DPO) postal codes, while individual municipalities (other than `Siddharthanagar`/`Bhairahawa`) do not yet carry area-post-office (A.P.O.) codes.
4. **Confidence Scores (`matchReverseGeocodeDetailed`):**
   - Confidence values (`1.0`, `0.85`, `0.6`, `0.3`, `0.0`) are heuristic match-quality indicators, not statistically calibrated probabilities.
5. **External CI & npm Trusted Publishing:**
   - Node.js `18` and `20` are configured in `.github/workflows/ci.yml` but have not been executed locally (local runtime is Node.js `v22.13.1`).
   - npm Trusted Publishing (OIDC) in `.github/workflows/publish.yml` requires configuring the Trusted Publisher on `npmjs.com` for `ma-nees/nepal-locations` before it can publish without a token.
