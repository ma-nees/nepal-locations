import { describe, expect, it } from "@jest/globals";
import {
  getDistrictsByProvince,
  getMunicipalitiesByDistrict,
  getProvinces,
  getTolesByLocation,
  matchReverseGeocodeToNepal,
} from "@/lib/dovan/nepal-locations";

describe("nepal-locations (info-nepal SDK)", () => {
  it("returns all 7 provinces and 77 districts with municipalities", () => {
    const provinces = getProvinces();
    expect(provinces).toHaveLength(7);

    const allDistricts = provinces.flatMap((province) => getDistrictsByProvince(province));
    expect(allDistricts).toHaveLength(77);

    for (const district of allDistricts) {
      const municipalities = getMunicipalitiesByDistrict(district);
      expect(municipalities.length).toBeGreaterThan(0);
    }
  });

  it("resolves Bagmati -> Kathmandu -> Kathmandu Metropolitan City -> popular toles", () => {
    const districts = getDistrictsByProvince("Bagmati Province");
    expect(districts).toContain("Kathmandu");

    const municipalities = getMunicipalitiesByDistrict("Kathmandu");
    expect(municipalities).toContain("Kathmandu Metropolitan City");

    const toles = getTolesByLocation("Bagmati Province", "Kathmandu", "Kathmandu Metropolitan City");
    expect(toles).toContain("Lazimpat");
  });

  it("matches Nominatim reverse-geocode data to province, district, and municipality", () => {
    const matched = matchReverseGeocodeToNepal({
      state: "Bagmati Province",
      district: "Kathmandu District",
      city: "Kathmandu",
      suburb: "Lazimpat",
      road: "Lazimpat Road",
    });

    expect(matched.province).toBe("Bagmati Province");
    expect(matched.district).toBe("Kathmandu");
    expect(matched.municipality).toBe("Kathmandu Metropolitan City");
    expect(matched.tole).toBe("Lazimpat");
    expect(matched.street).toBe("Lazimpat Road");
  });
});
