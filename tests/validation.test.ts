import { describe, expect, it } from "vitest";
import { country } from "../src/data/country.js";
import { districts } from "../src/data/districts.js";
import { localities } from "../src/data/localities.js";
import { municipalities } from "../src/data/municipalities.js";
import { provinces } from "../src/data/provinces.js";
import { validateDatasets } from "../src/utils/validate.js";

describe("dataset integrity validation", () => {
  it("passes validation with zero errors on official datasets", () => {
    const report = validateDatasets();
    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.summary).toEqual({
      provinces: 7,
      districts: 77,
      municipalities: 753,
      wards: 6743,
      localities: localities.length,
    });
  });

  it("detects duplicate IDs, invalid parents, and missing names", () => {
    const badProvinces = [...provinces, provinces[0]!];
    const badDistricts = [
      { ...districts[0]!, provinceId: "INVALID-PROV", nameNp: "" },
      ...districts.slice(1),
    ];
    const badMunicipalities = [
      { ...municipalities[0]!, wardCount: 0 },
      ...municipalities.slice(1),
    ];

    const report = validateDatasets({
      country,
      provinces: badProvinces,
      districts: badDistricts,
      municipalities: badMunicipalities,
      localities,
    });

    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.code === "DUPLICATE_OR_EMPTY_ID")).toBe(
      true,
    );
    expect(report.errors.some((e) => e.code === "INVALID_PROVINCE_COUNT")).toBe(
      true,
    );
    expect(
      report.errors.some((e) => e.code === "INVALID_PROVINCE_REFERENCE"),
    ).toBe(true);
    expect(report.errors.some((e) => e.code === "MISSING_BILINGUAL_NAME")).toBe(
      true,
    );
    expect(report.errors.some((e) => e.code === "INVALID_WARD_COUNT")).toBe(
      true,
    );
  });
});
