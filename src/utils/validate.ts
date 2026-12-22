import { country as defaultCountry } from "../data/country.js";
import { provinces as defaultProvinces } from "../data/provinces.js";
import { districts as defaultDistricts } from "../data/districts.js";
import { municipalities as defaultMunicipalities } from "../data/municipalities.js";
import { localities as defaultLocalities } from "../data/localities.js";
import type {
  Country,
  District,
  Locality,
  Municipality,
  Province,
  ValidationIssue,
  ValidationReport,
} from "../types/index.js";

export interface DatasetBundle {
  country: Country;
  provinces: readonly Province[];
  districts: readonly District[];
  municipalities: readonly Municipality[];
  localities: readonly Locality[];
}

const EXPECTED_COUNTS = {
  provinces: 7,
  districts: 77,
  municipalities: 753,
  metropolitanCities: 6,
  subMetropolitanCities: 11,
  urbanMunicipalities: 276,
  ruralMunicipalities: 460,
  wards: 6743,
};

/**
 * Validates the referential integrity, counts, IDs, and bilingual completeness
 * of all Nepal administrative and locality datasets.
 */
export function validateDatasets(
  bundle: DatasetBundle = {
    country: defaultCountry,
    provinces: defaultProvinces,
    districts: defaultDistricts,
    municipalities: defaultMunicipalities,
    localities: defaultLocalities,
  },
): ValidationReport {
  const issues: ValidationIssue[] = [];

  const addIssue = (issue: ValidationIssue) => {
    issues.push(issue);
  };

  // 1. Validate Provinces
  const provinceMap = new Map<string, Province>();
  for (const prov of bundle.provinces) {
    if (!prov.id || provinceMap.has(prov.id)) {
      addIssue({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "province",
        entityId: prov.id,
        message: `Duplicate or empty province ID: "${prov.id}".`,
      });
    } else {
      provinceMap.set(prov.id, prov);
    }

    if (!prov.name?.trim() || !prov.nameNp?.trim()) {
      addIssue({
        severity: "error",
        code: "MISSING_BILINGUAL_NAME",
        entityType: "province",
        entityId: prov.id,
        message: `Province "${prov.id}" is missing English or Nepali name.`,
      });
    }

    if (prov.countryId !== bundle.country.id) {
      addIssue({
        severity: "error",
        code: "INVALID_PARENT_REFERENCE",
        entityType: "province",
        entityId: prov.id,
        message: `Province "${prov.id}" has invalid countryId "${prov.countryId}".`,
      });
    }
  }

  if (bundle.provinces.length !== EXPECTED_COUNTS.provinces) {
    addIssue({
      severity: "error",
      code: "INVALID_PROVINCE_COUNT",
      entityType: "province",
      message: `Expected ${EXPECTED_COUNTS.provinces} provinces, found ${bundle.provinces.length}.`,
    });
  }

  // 2. Validate Districts
  const districtMap = new Map<string, District>();
  for (const dist of bundle.districts) {
    if (!dist.id || districtMap.has(dist.id)) {
      addIssue({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "district",
        entityId: dist.id,
        message: `Duplicate or empty district ID: "${dist.id}".`,
      });
    } else {
      districtMap.set(dist.id, dist);
    }

    if (!dist.name?.trim() || !dist.nameNp?.trim()) {
      addIssue({
        severity: "error",
        code: "MISSING_BILINGUAL_NAME",
        entityType: "district",
        entityId: dist.id,
        message: `District "${dist.id}" is missing English or Nepali name.`,
      });
    }

    if (!provinceMap.has(dist.provinceId)) {
      addIssue({
        severity: "error",
        code: "INVALID_PROVINCE_REFERENCE",
        entityType: "district",
        entityId: dist.id,
        message: `District "${dist.id}" (${dist.name}) references unknown provinceId "${dist.provinceId}".`,
      });
    }
  }

  if (bundle.districts.length !== EXPECTED_COUNTS.districts) {
    addIssue({
      severity: "error",
      code: "INVALID_DISTRICT_COUNT",
      entityType: "district",
      message: `Expected ${EXPECTED_COUNTS.districts} districts, found ${bundle.districts.length}.`,
    });
  }

  // 3. Validate Municipalities & Wards
  const municipalityMap = new Map<string, Municipality>();
  let totalWards = 0;
  let metroCount = 0;
  let subMetroCount = 0;
  let urbanMuniCount = 0;
  let ruralMuniCount = 0;

  for (const muni of bundle.municipalities) {
    if (!muni.id || municipalityMap.has(muni.id)) {
      addIssue({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "municipality",
        entityId: muni.id,
        message: `Duplicate or empty municipality ID: "${muni.id}".`,
      });
    } else {
      municipalityMap.set(muni.id, muni);
    }

    if (!muni.name?.trim() || !muni.nameNp?.trim()) {
      addIssue({
        severity: "error",
        code: "MISSING_BILINGUAL_NAME",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" is missing English or Nepali name.`,
      });
    }

    const parentDistrict = districtMap.get(muni.districtId);
    if (!parentDistrict) {
      addIssue({
        severity: "error",
        code: "INVALID_DISTRICT_REFERENCE",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" (${muni.name}) references unknown districtId "${muni.districtId}".`,
      });
    } else if (parentDistrict.provinceId !== muni.provinceId) {
      addIssue({
        severity: "error",
        code: "MISMATCHED_PROVINCE_REFERENCE",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" provinceId "${muni.provinceId}" does not match district's provinceId "${parentDistrict.provinceId}".`,
      });
    }

    if (!provinceMap.has(muni.provinceId)) {
      addIssue({
        severity: "error",
        code: "INVALID_PROVINCE_REFERENCE",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" references unknown provinceId "${muni.provinceId}".`,
      });
    }

    if (!Number.isInteger(muni.wardCount) || muni.wardCount < 1 || muni.wardCount > 35) {
      addIssue({
        severity: "error",
        code: "INVALID_WARD_COUNT",
        entityType: "ward",
        entityId: muni.id,
        message: `Municipality "${muni.id}" (${muni.name}) has invalid wardCount: ${muni.wardCount}.`,
      });
    } else {
      totalWards += muni.wardCount;
    }

    switch (muni.type) {
      case "Metropolitan City":
        metroCount++;
        break;
      case "Sub-Metropolitan City":
        subMetroCount++;
        break;
      case "Municipality":
        urbanMuniCount++;
        break;
      case "Rural Municipality":
        ruralMuniCount++;
        break;
      default:
        addIssue({
          severity: "error",
          code: "INVALID_LOCAL_GOVERNMENT_TYPE",
          entityType: "municipality",
          entityId: muni.id,
          message: `Municipality "${muni.id}" has unknown type "${String(muni.type)}".`,
        });
    }
  }

  if (bundle.municipalities.length !== EXPECTED_COUNTS.municipalities) {
    addIssue({
      severity: "error",
      code: "INVALID_MUNICIPALITY_COUNT",
      entityType: "municipality",
      message: `Expected ${EXPECTED_COUNTS.municipalities} local levels, found ${bundle.municipalities.length}.`,
    });
  }

  if (
    metroCount !== EXPECTED_COUNTS.metropolitanCities ||
    subMetroCount !== EXPECTED_COUNTS.subMetropolitanCities ||
    urbanMuniCount !== EXPECTED_COUNTS.urbanMunicipalities ||
    ruralMuniCount !== EXPECTED_COUNTS.ruralMunicipalities
  ) {
    addIssue({
      severity: "error",
      code: "INVALID_LOCAL_GOVERNMENT_BREAKDOWN",
      entityType: "municipality",
      message: `Local government breakdown mismatch: Metro=${metroCount}, SubMetro=${subMetroCount}, Urban=${urbanMuniCount}, Rural=${ruralMuniCount}.`,
    });
  }

  if (totalWards !== EXPECTED_COUNTS.wards) {
    addIssue({
      severity: "error",
      code: "INVALID_TOTAL_WARD_COUNT",
      entityType: "ward",
      message: `Expected ${EXPECTED_COUNTS.wards} total wards, found ${totalWards}.`,
    });
  }

  // 4. Validate Localities
  const localityIds = new Set<string>();
  for (const loc of bundle.localities) {
    if (!loc.id || localityIds.has(loc.id)) {
      addIssue({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "locality",
        entityId: loc.id,
        message: `Duplicate or empty locality ID: "${loc.id}".`,
      });
    } else {
      localityIds.add(loc.id);
    }

    if (!loc.name?.trim()) {
      addIssue({
        severity: "error",
        code: "MISSING_LOCALITY_NAME",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" is missing a name.`,
      });
    }

    const muni = municipalityMap.get(loc.municipalityId);
    if (!muni) {
      addIssue({
        severity: "error",
        code: "INVALID_MUNICIPALITY_REFERENCE",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" (${loc.name}) references unknown municipalityId "${loc.municipalityId}".`,
      });
    } else {
      if (muni.districtId !== loc.districtId) {
        addIssue({
          severity: "error",
          code: "MISMATCHED_DISTRICT_REFERENCE",
          entityType: "locality",
          entityId: loc.id,
          message: `Locality "${loc.id}" districtId "${loc.districtId}" does not match municipality's districtId "${muni.districtId}".`,
        });
      }
      if (muni.provinceId !== loc.provinceId) {
        addIssue({
          severity: "error",
          code: "MISMATCHED_PROVINCE_REFERENCE",
          entityType: "locality",
          entityId: loc.id,
          message: `Locality "${loc.id}" provinceId "${loc.provinceId}" does not match municipality's provinceId "${muni.provinceId}".`,
        });
      }
      if (
        loc.wardNumber !== undefined &&
        (!Number.isInteger(loc.wardNumber) ||
          loc.wardNumber < 1 ||
          loc.wardNumber > muni.wardCount)
      ) {
        addIssue({
          severity: "error",
          code: "INVALID_WARD_NUMBER",
          entityType: "locality",
          entityId: loc.id,
          message: `Locality "${loc.id}" has wardNumber ${loc.wardNumber} outside municipality "${muni.name}" range 1..${muni.wardCount}.`,
        });
      }
    }

    if (!loc.nameNp?.trim()) {
      addIssue({
        severity: "warning",
        code: "MISSING_LOCALITY_NEPALI_NAME",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" (${loc.name}) does not have a Nepali name yet.`,
      });
    }
  }

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: {
      provinces: bundle.provinces.length,
      districts: bundle.districts.length,
      municipalities: bundle.municipalities.length,
      wards: totalWards,
      localities: bundle.localities.length,
    },
  };
}
