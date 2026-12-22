import { describe, expect, it } from "vitest";
import {
  matchReverseGeocodeDetailed,
  matchReverseGeocodeToNepal,
  type NominatimAddress,
} from "../src/index.js";

describe("matchReverseGeocodeToNepal", () => {
  it("matches exact Nominatim fixture to Kathmandu Metropolitan City", () => {
    const res = matchReverseGeocodeToNepal({
      state: "Bagmati Province",
      district: "Kathmandu District",
      city: "Kathmandu",
      suburb: "Lazimpat",
      house_number: "42",
      road: "Lazimpat Road",
    });

    expect(res.province).toBe("Bagmati Province");
    expect(res.district).toBe("Kathmandu");
    expect(res.municipality).toBe("Kathmandu Metropolitan City");
    expect(res.tole).toBe("Lazimpat");
    expect(res.street).toBe("42 Lazimpat Road");
    expect(res.provinceId).toBe("NP-P3");
    expect(res.districtId).toBe("NP-D27");
    expect(res.ambiguous).toBeUndefined();
    expect(res.matchedBy).toBe("exact");
  });

  it("matches Nepali Devanagari Nominatim fields", () => {
    const res = matchReverseGeocodeToNepal({
      state: "गण्डकी प्रदेश",
      district: "कास्की",
      city: "पोखरा",
    });

    expect(res.provinceId).toBe("NP-P4");
    expect(res.district).toBe("Kaski");
    expect(res.municipality).toBe("Pokhara Metropolitan City");
  });

  it("flags ambiguous municipality matches when district context is missing", () => {
    const res = matchReverseGeocodeToNepal({
      city: "Sunkoshi",
    });

    expect(res.ambiguous).toBe(true);
    expect(res.municipalityId).toBeUndefined();
    expect(res.municipality).toBe("Sunkoshi");
  });

  it("disambiguates shared municipality names when district is provided", () => {
    const res = matchReverseGeocodeToNepal({
      district: "Sindhupalchok",
      city: "Sunkoshi",
    });

    expect(res.ambiguous).toBeUndefined();
    expect(res.district).toBe("Sindhupalchok");
    expect(res.municipality).toBe("Sunkoshi Rural Municipality");
    expect(res.municipalityId).toBeDefined();
  });

  it("preserves unmatched fields and handles malformed or nullish inputs safely", () => {
    const unmatched = matchReverseGeocodeToNepal({
      state: "Unknown State",
      district: "Unknown District",
      city: "Unknown Town",
      neighbourhood: "Custom Tole",
      road: "Ring Road",
    });

    expect(unmatched.province).toBe("Unknown State");
    expect(unmatched.district).toBe("Unknown");
    expect(unmatched.municipality).toBe("Unknown Town");
    expect(unmatched.tole).toBe("Custom Tole");
    expect(unmatched.street).toBe("Ring Road");
    expect(unmatched.provinceId).toBeUndefined();

    const empty = matchReverseGeocodeToNepal(
      null as unknown as NominatimAddress,
    );
    expect(empty).toEqual({
      province: "",
      district: "",
      municipality: "",
      tole: "",
      street: "",
    });
  });

  it("returns detailed provenance, candidates, and missingFields from matchReverseGeocodeDetailed", () => {
    const detailed = matchReverseGeocodeDetailed({
      city: "Sunkoshi",
    });
    expect(detailed.ambiguous.municipality).toBe(true);
    expect(detailed.candidates.length).toBeGreaterThan(1);
    expect(detailed.confidence).toBe(0.3);
    expect(detailed.missingFields).toContain("state");
    expect(detailed.missingFields).toContain("district");

    const exact = matchReverseGeocodeDetailed({
      state: "Bagmati Province",
      district: "Kathmandu",
      city: "Kathmandu",
      suburb: "Lazimpat",
      road: "Lazimpat Road",
    });
    expect(exact.matchMethod).toBe("exact");
    expect(exact.confidence).toBe(1.0);
    expect(exact.levels.province.method).toBe("exact");
    expect(exact.levels.district.method).toBe("exact");
    expect(exact.levels.municipality.method).toBe("exact");
    expect(exact.levels.locality.method).toBe("exact");
    expect(exact.matched.province?.id).toBe("NP-P3");
    expect(exact.matched.locality?.name).toBe("Lazimpat");
    expect(exact.unmatched).toEqual({});

    // Independent per-level methods: exact province + fuzzy municipality
    const mixed = matchReverseGeocodeDetailed({
      state: "Bagmati Province",
      district: "Kathmandu",
      city: "Kathmandu Metro Area",
    });
    expect(mixed.levels.province.method).toBe("exact");
    expect(mixed.levels.municipality.method).toBe("fuzzy");
    expect(mixed.matchMethod).toBe("fuzzy");
    expect(mixed.confidence).toBe(0.6);
  });

  it("handles exact, alias, fuzzy, unmatched, and ambiguous locality matching with confidence", () => {
    // Alias locality match ("Boudha" -> "Bouddha")
    const aliasLoc = matchReverseGeocodeDetailed({
      state: "Bagmati Province",
      district: "Kathmandu",
      city: "Kathmandu",
      suburb: "Boudha",
    });
    expect(aliasLoc.matched.locality?.name).toBe("Bouddha");
    expect(aliasLoc.levels.locality.method).toBe("alias");
    expect(aliasLoc.levels.locality.confidence).toBe(0.85);
    expect(aliasLoc.confidence).toBe(0.85);

    // Fuzzy locality match ("Lazimpat Area" -> "Lazimpat")
    const fuzzyLoc = matchReverseGeocodeDetailed({
      state: "Bagmati Province",
      district: "Kathmandu",
      city: "Kathmandu",
      suburb: "Lazimpat Area",
    });
    expect(fuzzyLoc.matched.locality?.name).toBe("Lazimpat");
    expect(fuzzyLoc.levels.locality.method).toBe("fuzzy");
    expect(fuzzyLoc.confidence).toBe(0.6);

    // Ambiguous locality collision ("Chowk" in Pokhara matches Prithvi Chowk & Srijana Chowk)
    const ambigLoc = matchReverseGeocodeDetailed({
      state: "Gandaki Province",
      district: "Kaski",
      city: "Pokhara",
      suburb: "Chowk",
    });
    expect(ambigLoc.ambiguous.locality).toBe(true);
    expect(ambigLoc.levels.locality.ambiguous).toBe(true);
    expect(ambigLoc.matched.locality).toBeUndefined();
    expect(
      ambigLoc.candidates.filter((c) => c.entityType === "locality").length,
    ).toBeGreaterThan(1);
    expect(ambigLoc.confidence).toBe(0.3);
    expect(ambigLoc.legacy.ambiguous).toBe(true);

    // Unmatched locality preserves original string without inflating confidence
    const unmatchedLoc = matchReverseGeocodeDetailed({
      state: "Bagmati Province",
      district: "Kathmandu",
      city: "Kathmandu",
      suburb: "Unknown Tole",
    });
    expect(unmatchedLoc.matched.locality).toBeUndefined();
    expect(unmatchedLoc.levels.locality.matched).toBe(false);
    expect(unmatchedLoc.unmatched.tole).toBe("Unknown Tole");
    expect(unmatchedLoc.confidence).toBe(1.0);
  });
});
