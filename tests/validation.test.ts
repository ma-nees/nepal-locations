import { describe, expect, it } from "vitest";
import country from "../src/data/country.js";
import districts from "../src/data/districts.js";
import localities from "../src/data/localities.js";
import municipalities from "../src/data/municipalities.js";
import provinces from "../src/data/provinces.js";
import {
  validateCountry,
  validateDatasets,
  validateLocalities,
} from "../src/utils/validate.js";

describe("dataset integrity validation", () => {
  it("passes validation with zero errors on official datasets while surfacing warnings and info notices", () => {
    const report = validateDatasets();
    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.warnings.length).toBeGreaterThan(0);
    expect(report.infos.length).toBeGreaterThan(0);
    expect(report.summary).toEqual({
      provinces: 7,
      districts: 77,
      municipalities: 753,
      wards: 6743,
      localities: localities.length,
    });
  });

  it("detects duplicate IDs, duplicate names, invalid parents, and missing names", () => {
    const badProvinces = [...provinces, provinces[0]!];
    const badDistricts = [
      { ...districts[0]!, provinceId: "INVALID-PROV", nameNp: "" },
      ...districts.slice(1),
    ];
    const badMunicipalities = [
      { ...municipalities[0]!, wardCount: 0 },
      { ...municipalities[1]!, id: "NP-M9999", name: municipalities[0]!.name, districtId: municipalities[0]!.districtId, provinceId: municipalities[0]!.provinceId },
      ...municipalities.slice(2),
    ];

    const report = validateDatasets({
      country,
      provinces: badProvinces,
      districts: badDistricts,
      municipalities: badMunicipalities,
      localities,
    });

    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.code === "DUPLICATE_OR_EMPTY_ID")).toBe(true);
    expect(report.errors.some((e) => e.code === "INVALID_PROVINCE_COUNT")).toBe(true);
    expect(report.errors.some((e) => e.code === "INVALID_PROVINCE_REFERENCE")).toBe(true);
    expect(report.errors.some((e) => e.code === "MISSING_BILINGUAL_NAME")).toBe(true);
    expect(report.errors.some((e) => e.code === "INVALID_WARD_COUNT")).toBe(true);
    expect(report.errors.some((e) => e.code === "DUPLICATE_NAME_IN_PARENT")).toBe(true);
  });

  it("validates country totals and locality ward bounds", () => {
    const badCountryIssues = validateCountry(
      { ...country, totalProvinces: 6 },
      { provinces: 7, districts: 77, municipalities: 753, wards: 6743 },
    );
    expect(badCountryIssues.some((i) => i.code === "COUNTRY_COUNT_MISMATCH")).toBe(true);

    const muniMap = new Map(municipalities.map((m) => [m.id, m]));
    const badLocalityIssues = validateLocalities(
      [
        {
          ...localities[0]!,
          wardNumber: 999,
          verificationStatus: "unverified",
        },
      ],
      muniMap,
    );
    expect(badLocalityIssues.some((i) => i.code === "INVALID_WARD_NUMBER")).toBe(true);
    expect(badLocalityIssues.some((i) => i.code === "UNVERIFIED_LOCALITY")).toBe(true);
  });
});
