import { describe, expect, it } from "vitest";
import {
  createNepalAddress,
  formatNepalAddress,
  getCountry,
  getDatasetMetadata,
  getDistrictById,
  getDistrictByName,
  getDistricts,
  getLocalities,
  getLocalityById,
  getMunicipalities,
  getMunicipalitiesByName,
  getMunicipalityById,
  getMunicipalityByName,
  getProvinceById,
  getProvinceByName,
  getProvinces,
  getWard,
  getWardById,
  getWards,
  matchReverseGeocodeToNepal,
  NEPAL_APPROXIMATE_BOUNDS,
  paginate,
  validateAddress,
  validateCoordinates,
} from "../src/index.js";

describe("nepal-locations administrative hierarchy", () => {
  it("returns accurate country metadata for Nepal", () => {
    const country = getCountry();
    expect(country.id).toBe("NP");
    expect(country.name).toBe("Nepal");
    expect(country.nameNp).toBe("नेपाल");
    expect(country.totalProvinces).toBe(7);
    expect(country.totalDistricts).toBe(77);
    expect(country.totalMunicipalities).toBe(753);
    expect(country.totalWards).toBe(6743);

    const meta = getDatasetMetadata();
    expect(meta.counts.metropolitanCities).toBe(6);
    expect(meta.counts.subMetropolitanCities).toBe(11);
    expect(meta.counts.urbanMunicipalities).toBe(276);
    expect(meta.counts.ruralMunicipalities).toBe(460);
  });

  it("returns all 7 provinces with English and Nepali names", () => {
    const provinces = getProvinces();
    expect(provinces).toHaveLength(7);
    for (const p of provinces) {
      expect(p.id).toMatch(/^NP-P[1-7]$/);
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.nameNp.length).toBeGreaterThan(0);
    }

    const bagmati = getProvinceById("NP-P3");
    expect(bagmati?.name).toBe("Bagmati Province");
    expect(bagmati?.nameNp).toBe("बागमती प्रदेश");

    expect(getProvinceByName("बागमती प्रदेश")?.id).toBe("NP-P3");
    expect(getProvinceByName("bagmati")?.id).toBe("NP-P3");
    expect(getProvinceById("INVALID")).toBeUndefined();
    expect(getProvinceById("")).toBeUndefined();
  });

  it("returns all 77 districts with valid province relationships", () => {
    const allDistricts = getDistricts();
    expect(allDistricts).toHaveLength(77);

    const provinces = getProvinces();
    const provinceIds = new Set(provinces.map((p) => p.id));

    for (const d of allDistricts) {
      expect(provinceIds.has(d.provinceId)).toBe(true);
      expect(d.name.length).toBeGreaterThan(0);
      expect(d.nameNp.length).toBeGreaterThan(0);
    }

    const bagmatiDistricts = getDistricts({ provinceId: "NP-P3" });
    expect(bagmatiDistricts).toHaveLength(13);
    expect(bagmatiDistricts.some((d) => d.name === "Kathmandu")).toBe(true);

    const ktm = getDistrictByName("Kathmandu");
    expect(ktm?.nameNp).toBe("काठमाडौँ");
    expect(ktm?.ecologicalBelt).toBe("Hill");
    expect(ktm?.ecologicalBeltNp).toBe("पहाड");
    expect(ktm?.postalCode).toBe("44600");
    expect(getDistricts({ ecologicalBelt: "Mountain" })).toHaveLength(21);
    expect(getDistricts({ ecologicalBelt: "Hill" })).toHaveLength(35);
    expect(getDistricts({ ecologicalBelt: "Terai" })).toHaveLength(21);
    expect(allDistricts.every((d) => /^\d{5}$/.test(d.postalCode ?? ""))).toBe(true);
    expect(getDistrictByName("काठमाडौँ")?.id).toBe(ktm?.id);
    expect(getDistrictByName("EasternRukum")?.name).toBe("Eastern Rukum");
    expect(getDistrictById("NP-D08")?.name).toBe("Panchthar");
    expect(getDistrictById("NP-D32")?.name).toBe("Ramechhap");
    expect(getDistrictById("NP-D44")?.name).toBe("Parbat");
    expect(getDistrictById("NP-D74")?.name).toBe("Achham");
    // Backward-compatible legacy spelling aliases
    expect(getDistrictByName("Pachthar")?.id).toBe("NP-D08");
    expect(getDistrictByName("Ramechap")?.id).toBe("NP-D32");
    expect(getDistrictByName("Parwat")?.id).toBe("NP-D44");
    expect(getDistrictByName("Acham")?.id).toBe("NP-D74");
    expect(getDistrictById("NP-D999")).toBeUndefined();
  });

  it("returns all 753 local levels with accurate types and parent references", () => {
    const allMunicipalities = getMunicipalities();
    expect(allMunicipalities).toHaveLength(753);

    expect(getMunicipalities({ type: "Metropolitan City" })).toHaveLength(6);
    expect(getMunicipalities({ type: "Sub-Metropolitan City" })).toHaveLength(11);
    expect(getMunicipalities({ type: "Municipality" })).toHaveLength(276);
    expect(getMunicipalities({ type: "Rural Municipality" })).toHaveLength(460);

    const ktmDist = getDistrictByName("Kathmandu");
    expect(ktmDist).toBeDefined();
    const ktmMunis = getMunicipalities({ districtId: ktmDist!.id });
    expect(ktmMunis.length).toBeGreaterThan(0);

    const ktmMetro = getMunicipalitiesByName(
      "Kathmandu Metropolitan City",
      ktmDist!.id,
    )[0];
    expect(ktmMetro).toBeDefined();
    expect(ktmMetro?.wardCount).toBe(32);
    expect(getMunicipalityById(ktmMetro!.id)?.name).toBe(
      "Kathmandu Metropolitan City",
    );
    expect(getMunicipalityByName("Pokhara", undefined)?.name).toBe(
      "Pokhara Metropolitan City",
    );
    expect(getMunicipalityById("NON-EXISTENT")).toBeUndefined();
  });

  it("retrieves all 6,743 wards and supports ward lookups", () => {
    const allWards = getWards();
    expect(allWards).toHaveLength(6743);

    const ktmMetro = getMunicipalitiesByName("Kathmandu Metropolitan City")[0]!;
    const ktmWards = getWards({ municipalityId: ktmMetro.id });
    expect(ktmWards).toHaveLength(32);
    expect(ktmWards[0]?.wardNumber).toBe(1);
    expect(ktmWards[31]?.wardNumber).toBe(32);

    const ward5 = getWard(ktmMetro.id, 5);
    expect(ward5?.name).toBe("Ward No. 5");
    expect(ward5?.nameNp).toBe("वडा नं. ५");
    expect(getWardById(ward5!.id)?.wardNumber).toBe(5);

    expect(getWard(ktmMetro.id, 99)).toBeUndefined();
    expect(getWard("INVALID", 1)).toBeUndefined();
  });

  it("supports pagination across datasets", () => {
    const page1 = getDistricts({ limit: 10, offset: 0 });
    const page2 = getDistricts({ limit: 10, offset: 10 });
    expect(page1).toHaveLength(10);
    expect(page2).toHaveLength(10);
    expect(page1[0]?.id).not.toBe(page2[0]?.id);

    const paginated = paginate(getDistricts(), { limit: 20, offset: 60 });
    expect(paginated.items).toHaveLength(17);
    expect(paginated.total).toBe(77);
    expect(paginated.hasMore).toBe(false);

    const nanPaginated = paginate(getProvinces(), {
      limit: Number.NaN,
      offset: Number.NaN,
    });
    expect(nanPaginated.items).toHaveLength(7);
    expect(nanPaginated.offset).toBe(0);

    const edgePaginated = paginate([], {
      limit: -5,
      offset: Number.POSITIVE_INFINITY,
    });
    expect(edgePaginated.items).toEqual([]);
    expect(edgePaginated.hasMore).toBe(false);
    expect(getDistricts({ provinceName: "Bagmati Province", limit: 3.9 })).toHaveLength(3);
    expect(getDistricts({ provinceName: "Unknown" })).toEqual([]);
    expect(getMunicipalities({ districtName: "Kathmandu" }).length).toBeGreaterThan(0);
    expect(getMunicipalities({ districtName: "Unknown" })).toEqual([]);
    expect(getLocalities({ wardNumber: 999 })).toEqual([]);
  });

  it("retrieves localities separately from administrative divisions", () => {
    const ktmMetro = getMunicipalitiesByName("Kathmandu Metropolitan City")[0]!;
    const ktmLocalities = getLocalities({ municipalityId: ktmMetro.id });
    expect(ktmLocalities.some((l) => l.name === "Lazimpat")).toBe(true);

    const first = ktmLocalities[0]!;
    expect(getLocalityById(first.id)?.name).toBe(first.name);
    expect(getLocalityById("INVALID")).toBeUndefined();
  });
});

describe("NepalAddress model & reverse geocoding", () => {
  it("validates, creates, and formats a valid NepalAddress", () => {
    const addr = createNepalAddress({
      provinceName: "Bagmati Province",
      districtName: "Kathmandu",
      municipalityName: "Kathmandu Metropolitan City",
      wardNumber: 2,
      locality: "Lazimpat",
      street: "Lazimpat Road",
      postalCode: "44600",
    });

    expect(addr.country.id).toBe("NP");
    expect(addr.province.id).toBe("NP-P3");
    expect(addr.district.name).toBe("Kathmandu");
    expect(addr.municipality.type).toBe("Metropolitan City");
    expect(addr.ward?.wardNumber).toBe(2);
    expect(addr.localityRecord?.name).toBe("Lazimpat");

    const enFormatted = formatNepalAddress(addr, { includeCountry: true });
    expect(enFormatted).toContain("Kathmandu Metropolitan City-2");
    expect(enFormatted).toContain("Nepal");

    const npFormatted = formatNepalAddress(addr, {
      locale: "np",
      includeCountry: true,
    });
    expect(npFormatted).toContain("काठमाडौँ");
    expect(npFormatted).toContain("नेपाल");
  });

  it("rejects mismatched hierarchy and invalid ward numbers", () => {
    const result = validateAddress({
      provinceName: "Koshi Province",
      districtName: "Kathmandu",
      municipalityName: "Kathmandu Metropolitan City",
      wardNumber: 50,
      postalCode: "123",
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "DISTRICT_PROVINCE_MISMATCH")).toBe(
      true,
    );
    expect(result.errors.some((e) => e.code === "INVALID_WARD_NUMBER")).toBe(
      true,
    );
    expect(result.errors.some((e) => e.code === "INVALID_POSTAL_CODE")).toBe(
      true,
    );
  });

  it("matches Nominatim reverse-geocode data to Nepal hierarchy with IDs", () => {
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
    expect(matched.provinceId).toBe("NP-P3");
    expect(matched.districtId).toBeDefined();
    expect(matched.municipalityId).toBeDefined();
  });

  it("throws a descriptive error from createNepalAddress on invalid input", () => {
    expect(() =>
      createNepalAddress({
        provinceName: "Bagmati Province",
        districtName: "Kathmandu",
        municipalityName: "Kathmandu Metropolitan City",
        wardNumber: 99,
      }),
    ).toThrow(/Invalid Nepal address/);
  });

  it("enforces runtime immutability across all data-returning functions", () => {
    const country = getCountry();
    expect(Object.isFrozen(country)).toBe(true);
    const provinces = getProvinces();
    expect(Object.isFrozen(provinces[0])).toBe(true);
    const ward = getWard("NP-M2701", 1)!;
    expect(Object.isFrozen(ward)).toBe(true);
    expect(() => {
      (ward as unknown as { name: string }).name = "Mutated";
    }).toThrow(TypeError);
  });

  it("validates coordinates globally and against Nepal approximate bounds", () => {
    const ktm = validateCoordinates(
      { latitude: 27.7172, longitude: 85.324 },
      { checkNepalBounds: true },
    );
    expect(ktm.globallyValid).toBe(true);
    expect(ktm.withinNepalBounds).toBe(true);
    expect(ktm.valid).toBe(true);

    const delhi = validateCoordinates(
      { latitude: 28.6139, longitude: 77.209 },
      { requireNepalBounds: true },
    );
    expect(delhi.globallyValid).toBe(true);
    expect(delhi.withinNepalBounds).toBe(false);
    expect(delhi.valid).toBe(false);

    expect(
      validateCoordinates({ latitude: 95, longitude: 85 }).globallyValid,
    ).toBe(false);
    expect(
      validateCoordinates({ latitude: 27, longitude: 190 }).globallyValid,
    ).toBe(false);
    expect(
      validateCoordinates({ latitude: Number.POSITIVE_INFINITY, longitude: 85 })
        .globallyValid,
    ).toBe(false);
    // Swapped lat/lng (outside Nepal bounds)
    expect(
      validateCoordinates({ latitude: 85.324, longitude: 27.7172 })
        .withinNepalBounds,
    ).toBe(false);
    // Partial coordinate object
    expect(
      validateCoordinates({ latitude: 27.7 } as unknown as {
        latitude: number;
        longitude: number;
      }).valid,
    ).toBe(false);
    expect(validateCoordinates(null).valid).toBe(false);
    expect(validateCoordinates(undefined).valid).toBe(false);
    expect(
      validateCoordinates({
        latitude: NEPAL_APPROXIMATE_BOUNDS.minLat,
        longitude: NEPAL_APPROXIMATE_BOUNDS.minLng,
      }).withinNepalBounds,
    ).toBe(true);

    const addrOut = validateAddress(
      {
        provinceId: "NP-P3",
        districtName: "Kathmandu",
        municipalityName: "Kathmandu Metropolitan City",
        wardNumber: 1,
        coordinates: { latitude: 28.6139, longitude: 77.209 },
      },
      { requireNepalBounds: true },
    );
    expect(addrOut.valid).toBe(false);
    expect(addrOut.errors.some((e) => e.code === "COORDINATES_OUTSIDE_NEPAL")).toBe(
      true,
    );

    // Invalid custom bounds
    expect(
      validateCoordinates(
        { latitude: 27.7, longitude: 85.3 },
        { bounds: { minLat: 30, maxLat: 26, minLng: 80, maxLng: 88 } },
      ).valid,
    ).toBe(false);
    expect(
      validateCoordinates(
        { latitude: 27.7, longitude: 85.3 },
        { bounds: { minLat: 26, maxLat: 30, minLng: 88, maxLng: 80 } },
      ).valid,
    ).toBe(false);
    expect(
      validateCoordinates(
        { latitude: 27.7, longitude: 85.3 },
        { bounds: { minLat: Number.NaN, maxLat: 30, minLng: 80, maxLng: 88 } },
      ).valid,
    ).toBe(false);
    expect(
      validateCoordinates(
        { latitude: 27.7, longitude: 85.3 },
        { bounds: { minLat: -95, maxLat: 30, minLng: 80, maxLng: 88 } },
      ).valid,
    ).toBe(false);
  });

  it("handles null/undefined inputs and empty filters safely", () => {
    expect(getProvinceById(undefined as unknown as string)).toBeUndefined();
    expect(getDistrictById(null as unknown as string)).toBeUndefined();
    expect(getMunicipalityById(undefined as unknown as string)).toBeUndefined();
    expect(getWardById(undefined as unknown as string)).toBeUndefined();
    expect(getWard(null as unknown as string, 1)).toBeUndefined();
    expect(getLocalityById(null as unknown as string)).toBeUndefined();

    expect(getMunicipalities({ provinceId: "NP-P4" })).toHaveLength(85);
    expect(
      getWards({ districtId: "NP-D27", wardNumber: 1 }).length,
    ).toBeGreaterThan(0);
    expect(
      getLocalities({
        provinceId: "NP-P5",
        type: "town",
        verifiedOnly: true,
      }).some((l) => l.name === "Bhairahawa"),
    ).toBe(true);

    // Empty results and invalid inputs
    expect(getDistricts({ provinceId: "INVALID" })).toEqual([]);
    expect(getMunicipalities({ districtId: "INVALID" })).toEqual([]);
    expect(getWards({ municipalityId: "INVALID" })).toEqual([]);
    expect(getLocalities({ municipalityId: "INVALID" })).toEqual([]);
    expect(getWard("NP-M2701", 1.5)).toBeUndefined();
    expect(getWard("NP-M2701", 0)).toBeUndefined();
    expect(
      validateAddress({
        provinceId: "NP-P3",
        districtName: "Kathmandu",
        municipalityName: "Kathmandu Metropolitan City",
        wardNumber: 1,
        coordinates: { latitude: Number.NaN, longitude: 85.3 },
      }).valid,
    ).toBe(false);

    // Additional validateAddress error branches
    expect(validateAddress(null as unknown as Parameters<typeof validateAddress>[0]).valid).toBe(false);
    expect(
      validateAddress({
        provinceId: "BAD-PROV",
        districtId: "BAD-DIST",
        municipalityId: "BAD-MUNI",
        wardNumber: 1,
      }).errors.map((e) => e.code),
    ).toEqual(
      expect.arrayContaining([
        "INVALID_PROVINCE_ID",
        "INVALID_DISTRICT_ID",
        "INVALID_MUNICIPALITY_ID",
      ]),
    );
    expect(
      validateAddress({
        provinceName: "NoSuchProvince",
        districtName: "NoSuchDistrict",
        municipalityName: "NoSuchMuni",
        wardNumber: 1,
      }).errors.map((e) => e.code),
    ).toEqual(
      expect.arrayContaining([
        "INVALID_PROVINCE_NAME",
        "INVALID_DISTRICT_NAME",
        "INVALID_MUNICIPALITY_NAME",
      ]),
    );
    expect(
      validateAddress({
        municipalityName: "Sunkoshi",
        wardNumber: 1,
      }).errors.some((e) => e.code === "AMBIGUOUS_MUNICIPALITY_NAME"),
    ).toBe(true);
  });
});
