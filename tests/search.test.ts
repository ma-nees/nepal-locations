import { describe, expect, it } from "vitest";
import { searchLocations } from "../src/index.js";

describe("searchLocations", () => {
  it("finds locations in English (case-insensitive)", () => {
    const results = searchLocations("bhairahawa");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.name).toBe("Bhairahawa");
    expect(results[0]?.entityType).toBe("locality");
    expect(results[0]?.localityType).toBe("town");
  });

  it("finds locations in Nepali (Devanagari)", () => {
    const results = searchLocations("पोखरा");
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.some(
        (r) =>
          r.entityType === "municipality" &&
          r.name === "Pokhara Metropolitan City",
      ),
    ).toBe(true);
  });

  it("filters by entityTypes and administrativeType", () => {
    const metros = searchLocations("a", {
      types: ["municipality"],
      administrativeType: "Metropolitan City",
    });
    expect(metros.length).toBeGreaterThan(0);
    expect(metros.every((m) => m.administrativeType === "Metropolitan City")).toBe(
      true,
    );
  });

  it("returns empty array for empty or whitespace queries", () => {
    expect(searchLocations("")).toEqual([]);
    expect(searchLocations("   ")).toEqual([]);
  });

  it("supports pagination on search results", () => {
    const all = searchLocations("pur", { limit: 100 });
    const page = searchLocations("pur", { limit: 5, offset: 2 });
    expect(page).toHaveLength(Math.min(5, Math.max(0, all.length - 2)));
    if (all.length > 2) {
      expect(page[0]?.id).toBe(all[2]?.id);
    }
  });

  it("handles Unicode Nepali Rural Municipality queries and large result sets", () => {
    const rural = searchLocations("हतुवागढी गाउँपालिका");
    expect(rural.some((r) => r.name === "Hatuwagadhi Rural Municipality")).toBe(
      true,
    );

    const large = searchLocations("a");
    expect(large.length).toBeGreaterThan(500);

    expect(searchLocations("zzzznonexistentlocation")).toEqual([]);
  });

  it("supports smart Romanized and abbreviation search", () => {
    const ktm = searchLocations("Ktm");
    expect(ktm.some((r) => r.name === "Kathmandu")).toBe(true);

    const pkr = searchLocations("Pkr");
    expect(pkr.some((r) => r.name === "Pokhara Metropolitan City")).toBe(true);

    const boudha = searchLocations("Boudha");
    expect(boudha.some((r) => r.name === "Bouddha")).toBe(true);

    const metro = searchLocations("kathmandu mahanagarpalika");
    expect(metro.some((r) => r.name === "Kathmandu Metropolitan City")).toBe(true);
  });

  it("normalizes NFD/NFC Unicode, deduplicates results, and handles non-string input safely", () => {
    const nfd = "पोखरा".normalize("NFD");
    const nfc = "पोखरा".normalize("NFC");
    expect(searchLocations(nfd)).toEqual(searchLocations(nfc));

    const results = searchLocations("kathmandu");
    const keys = results.map((r) => `${r.entityType}:${r.id}`);
    expect(new Set(keys).size).toBe(keys.length);

    expect(searchLocations(null as unknown as string)).toEqual([]);
    expect(searchLocations(undefined as unknown as string)).toEqual([]);
  });
});
