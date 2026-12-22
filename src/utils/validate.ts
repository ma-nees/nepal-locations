import defaultCountry from "../data/country.js";
import defaultDistricts from "../data/districts.js";
import defaultLocalities from "../data/localities.js";
import defaultMunicipalities from "../data/municipalities.js";
import defaultProvinces from "../data/provinces.js";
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

const ID_PATTERNS = {
  province: /^NP-P[1-7]$/,
  district: /^NP-D\d{2}$/,
  municipality: /^NP-M\d{4}$/,
  locality: /^NP-LOC-\d{4}$/,
};

const VALID_LOCALITY_TYPES = new Set([
  "village",
  "tole",
  "settlement",
  "chowk",
  "town",
  "landmark",
]);

function classifyIssue(issue: ValidationIssue): ValidationIssue {
  if (issue.category) return issue;
  if (issue.severity === "error") {
    return { ...issue, category: "invalid_record" };
  }
  if (issue.severity === "info") {
    return { ...issue, category: "expected" };
  }
  if (
    issue.code === "MISSING_LOCALITY_NEPALI_NAME" ||
    issue.code === "UNVERIFIED_LOCALITY" ||
    issue.code === "MISSING_LOCALITY_PROVENANCE"
  ) {
    return { ...issue, category: "requires_verification" };
  }
  return { ...issue, category: "data_quality_issue" };
}

/**
 * Validates country-level metadata and aggregate totals.
 */
export function validateCountry(
  country: Country,
  counts: { provinces: number; districts: number; municipalities: number; wards: number },
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (country.id !== "NP" || country.code !== "NP") {
    issues.push({
      severity: "error",
      code: "INVALID_COUNTRY_ID",
      entityType: "country",
      entityId: country.id,
      message: `Expected country id/code "NP", got "${country.id}" / "${country.code}".`,
    });
  }

  if (!country.name?.trim() || !country.nameNp?.trim()) {
    issues.push({
      severity: "error",
      code: "MISSING_BILINGUAL_NAME",
      entityType: "country",
      entityId: country.id,
      message: "Country record is missing English or Nepali name.",
    });
  }

  if (
    country.totalProvinces !== counts.provinces ||
    country.totalDistricts !== counts.districts ||
    country.totalMunicipalities !== counts.municipalities ||
    country.totalWards !== counts.wards
  ) {
    issues.push({
      severity: "error",
      code: "COUNTRY_COUNT_MISMATCH",
      entityType: "country",
      entityId: country.id,
      message: `Country aggregate counts do not match dataset totals.`,
    });
  }

  return issues;
}

/**
 * Validates all province records and returns issues plus a lookup map.
 */
export function validateProvinces(
  provinces: readonly Province[],
  countryId: string,
): { issues: ValidationIssue[]; provinceMap: Map<string, Province> } {
  const issues: ValidationIssue[] = [];
  const provinceMap = new Map<string, Province>();
  const seenNames = new Set<string>();

  for (const prov of provinces) {
    if (!prov.id || provinceMap.has(prov.id)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "province",
        entityId: prov.id,
        message: `Duplicate or empty province ID: "${prov.id}".`,
      });
    } else {
      provinceMap.set(prov.id, prov);
      if (!ID_PATTERNS.province.test(prov.id)) {
        issues.push({
          severity: "warning",
          code: "NON_STANDARD_ID_FORMAT",
          entityType: "province",
          entityId: prov.id,
          message: `Province ID "${prov.id}" does not match pattern NP-P[1-7].`,
        });
      }
    }

    if (!prov.name?.trim() || !prov.nameNp?.trim()) {
      issues.push({
        severity: "error",
        code: "MISSING_BILINGUAL_NAME",
        entityType: "province",
        entityId: prov.id,
        message: `Province "${prov.id}" is missing English or Nepali name.`,
      });
    } else {
      const normName = prov.name.trim().toLowerCase();
      if (seenNames.has(normName)) {
        issues.push({
          severity: "error",
          code: "DUPLICATE_NAME",
          entityType: "province",
          entityId: prov.id,
          message: `Duplicate province name "${prov.name}".`,
        });
      }
      seenNames.add(normName);
    }

    if (!prov.headquarters?.trim() || !prov.headquartersNp?.trim()) {
      issues.push({
        severity: "warning",
        code: "MISSING_HEADQUARTERS",
        entityType: "province",
        entityId: prov.id,
        message: `Province "${prov.id}" is missing English or Nepali headquarters.`,
      });
    }

    if (prov.countryId !== countryId) {
      issues.push({
        severity: "error",
        code: "INVALID_PARENT_REFERENCE",
        entityType: "province",
        entityId: prov.id,
        message: `Province "${prov.id}" has invalid countryId "${prov.countryId}".`,
      });
    }

    if (!prov.coordinates) {
      issues.push({
        severity: "info",
        code: "MISSING_OPTIONAL_COORDINATES",
        entityType: "province",
        entityId: prov.id,
        message: `Province "${prov.id}" (${prov.name}) has no optional coordinates.`,
      });
    }
  }

  if (provinces.length !== EXPECTED_COUNTS.provinces) {
    issues.push({
      severity: "error",
      code: "INVALID_PROVINCE_COUNT",
      entityType: "province",
      message: `Expected ${EXPECTED_COUNTS.provinces} provinces, found ${provinces.length}.`,
    });
  }

  return { issues, provinceMap };
}

/**
 * Validates all district records and their parent province references.
 */
export function validateDistricts(
  districts: readonly District[],
  provinceMap: Map<string, Province>,
): { issues: ValidationIssue[]; districtMap: Map<string, District> } {
  const issues: ValidationIssue[] = [];
  const districtMap = new Map<string, District>();
  const seenInProvince = new Set<string>();

  for (const dist of districts) {
    if (!dist.id || districtMap.has(dist.id)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "district",
        entityId: dist.id,
        message: `Duplicate or empty district ID: "${dist.id}".`,
      });
    } else {
      districtMap.set(dist.id, dist);
      if (!ID_PATTERNS.district.test(dist.id)) {
        issues.push({
          severity: "warning",
          code: "NON_STANDARD_ID_FORMAT",
          entityType: "district",
          entityId: dist.id,
          message: `District ID "${dist.id}" does not match pattern NP-D00.`,
        });
      }
    }

    if (!dist.name?.trim() || !dist.nameNp?.trim()) {
      issues.push({
        severity: "error",
        code: "MISSING_BILINGUAL_NAME",
        entityType: "district",
        entityId: dist.id,
        message: `District "${dist.id}" is missing English or Nepali name.`,
      });
    } else {
      const key = `${dist.provinceId}:${dist.name.trim().toLowerCase()}`;
      if (seenInProvince.has(key)) {
        issues.push({
          severity: "error",
          code: "DUPLICATE_NAME_IN_PARENT",
          entityType: "district",
          entityId: dist.id,
          message: `Duplicate district name "${dist.name}" in province "${dist.provinceId}".`,
        });
      }
      seenInProvince.add(key);
    }

    if (!dist.headquarters?.trim() || !dist.headquartersNp?.trim()) {
      issues.push({
        severity: "warning",
        code: "MISSING_HEADQUARTERS",
        entityType: "district",
        entityId: dist.id,
        message: `District "${dist.id}" is missing English or Nepali headquarters.`,
      });
    }

    if (!provinceMap.has(dist.provinceId)) {
      issues.push({
        severity: "error",
        code: "INVALID_PROVINCE_REFERENCE",
        entityType: "district",
        entityId: dist.id,
        message: `District "${dist.id}" (${dist.name}) references unknown provinceId "${dist.provinceId}".`,
      });
    }

    if (
      dist.ecologicalBelt !== "Mountain" &&
      dist.ecologicalBelt !== "Hill" &&
      dist.ecologicalBelt !== "Terai"
    ) {
      issues.push({
        severity: "error",
        code: "INVALID_ECOLOGICAL_BELT",
        entityType: "district",
        entityId: dist.id,
        message: `District "${dist.id}" has invalid ecologicalBelt "${String(dist.ecologicalBelt)}".`,
      });
    }

    if (dist.postalCode !== undefined && !/^\d{5}$/.test(dist.postalCode)) {
      issues.push({
        severity: "error",
        code: "INVALID_POSTAL_CODE",
        entityType: "district",
        entityId: dist.id,
        message: `District "${dist.id}" has invalid 5-digit postalCode "${dist.postalCode}".`,
      });
    }
  }

  if (districts.length !== EXPECTED_COUNTS.districts) {
    issues.push({
      severity: "error",
      code: "INVALID_DISTRICT_COUNT",
      entityType: "district",
      message: `Expected ${EXPECTED_COUNTS.districts} districts, found ${districts.length}.`,
    });
  }

  return { issues, districtMap };
}

/**
 * Validates all local government units, ward counts, and parent references.
 */
export function validateMunicipalities(
  municipalities: readonly Municipality[],
  provinceMap: Map<string, Province>,
  districtMap: Map<string, District>,
): {
  issues: ValidationIssue[];
  municipalityMap: Map<string, Municipality>;
  totalWards: number;
} {
  const issues: ValidationIssue[] = [];
  const municipalityMap = new Map<string, Municipality>();
  const seenInDistrict = new Set<string>();
  let totalWards = 0;
  let metroCount = 0;
  let subMetroCount = 0;
  let urbanMuniCount = 0;
  let ruralMuniCount = 0;

  for (const muni of municipalities) {
    if (!muni.id || municipalityMap.has(muni.id)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "municipality",
        entityId: muni.id,
        message: `Duplicate or empty municipality ID: "${muni.id}".`,
      });
    } else {
      municipalityMap.set(muni.id, muni);
      if (!ID_PATTERNS.municipality.test(muni.id)) {
        issues.push({
          severity: "warning",
          code: "NON_STANDARD_ID_FORMAT",
          entityType: "municipality",
          entityId: muni.id,
          message: `Municipality ID "${muni.id}" does not match pattern NP-M0000.`,
        });
      }
    }

    if (!muni.name?.trim() || !muni.nameNp?.trim()) {
      issues.push({
        severity: "error",
        code: "MISSING_BILINGUAL_NAME",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" is missing English or Nepali name.`,
      });
    } else {
      const key = `${muni.districtId}:${muni.name.trim().toLowerCase()}`;
      if (seenInDistrict.has(key)) {
        issues.push({
          severity: "error",
          code: "DUPLICATE_NAME_IN_PARENT",
          entityType: "municipality",
          entityId: muni.id,
          message: `Duplicate municipality name "${muni.name}" in district "${muni.districtId}".`,
        });
      }
      seenInDistrict.add(key);

      if (!muni.name.endsWith(muni.type)) {
        issues.push({
          severity: "warning",
          code: "NAME_TYPE_MISMATCH",
          entityType: "municipality",
          entityId: muni.id,
          message: `Municipality "${muni.name}" does not end with type "${muni.type}".`,
        });
      }
      if (!muni.nameNp.endsWith(muni.typeNp)) {
        issues.push({
          severity: "warning",
          code: "NEPALI_NAME_TYPE_MISMATCH",
          entityType: "municipality",
          entityId: muni.id,
          message: `Municipality "${muni.nameNp}" does not end with Nepali type "${muni.typeNp}".`,
        });
      }
    }

    if (!muni.shortName?.trim() || !muni.shortNameNp?.trim()) {
      issues.push({
        severity: "error",
        code: "MISSING_SHORT_NAME",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" is missing shortName or shortNameNp.`,
      });
    }

    const parentDistrict = districtMap.get(muni.districtId);
    if (!parentDistrict) {
      issues.push({
        severity: "error",
        code: "INVALID_DISTRICT_REFERENCE",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" (${muni.name}) references unknown districtId "${muni.districtId}".`,
      });
    } else if (parentDistrict.provinceId !== muni.provinceId) {
      issues.push({
        severity: "error",
        code: "MISMATCHED_PROVINCE_REFERENCE",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" provinceId "${muni.provinceId}" does not match district's provinceId "${parentDistrict.provinceId}".`,
      });
    }

    if (!provinceMap.has(muni.provinceId)) {
      issues.push({
        severity: "error",
        code: "INVALID_PROVINCE_REFERENCE",
        entityType: "municipality",
        entityId: muni.id,
        message: `Municipality "${muni.id}" references unknown provinceId "${muni.provinceId}".`,
      });
    }

    if (!Number.isInteger(muni.wardCount) || muni.wardCount < 1 || muni.wardCount > 35) {
      issues.push({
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
        issues.push({
          severity: "error",
          code: "INVALID_LOCAL_GOVERNMENT_TYPE",
          entityType: "municipality",
          entityId: muni.id,
          message: `Municipality "${muni.id}" has unknown type "${String(muni.type)}".`,
        });
    }
  }

  if (municipalities.length !== EXPECTED_COUNTS.municipalities) {
    issues.push({
      severity: "error",
      code: "INVALID_MUNICIPALITY_COUNT",
      entityType: "municipality",
      message: `Expected ${EXPECTED_COUNTS.municipalities} local levels, found ${municipalities.length}.`,
    });
  }

  if (
    metroCount !== EXPECTED_COUNTS.metropolitanCities ||
    subMetroCount !== EXPECTED_COUNTS.subMetropolitanCities ||
    urbanMuniCount !== EXPECTED_COUNTS.urbanMunicipalities ||
    ruralMuniCount !== EXPECTED_COUNTS.ruralMunicipalities
  ) {
    issues.push({
      severity: "error",
      code: "INVALID_LOCAL_GOVERNMENT_BREAKDOWN",
      entityType: "municipality",
      message: `Local government breakdown mismatch: Metro=${metroCount}, SubMetro=${subMetroCount}, Urban=${urbanMuniCount}, Rural=${ruralMuniCount}.`,
    });
  }

  if (totalWards !== EXPECTED_COUNTS.wards) {
    issues.push({
      severity: "error",
      code: "INVALID_TOTAL_WARD_COUNT",
      entityType: "ward",
      message: `Expected ${EXPECTED_COUNTS.wards} total wards, found ${totalWards}.`,
    });
  }

  return { issues, municipalityMap, totalWards };
}

/**
 * Validates all locality records and their parent administrative relationships.
 */
export function validateLocalities(
  localities: readonly Locality[],
  municipalityMap: Map<string, Municipality>,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const localityIds = new Set<string>();

  for (const loc of localities) {
    if (!loc.id || localityIds.has(loc.id)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_OR_EMPTY_ID",
        entityType: "locality",
        entityId: loc.id,
        message: `Duplicate or empty locality ID: "${loc.id}".`,
      });
    } else {
      localityIds.add(loc.id);
      if (!ID_PATTERNS.locality.test(loc.id)) {
        issues.push({
          severity: "warning",
          code: "NON_STANDARD_ID_FORMAT",
          entityType: "locality",
          entityId: loc.id,
          message: `Locality ID "${loc.id}" does not match pattern NP-LOC-0000.`,
        });
      }
    }

    if (!loc.name?.trim()) {
      issues.push({
        severity: "error",
        code: "MISSING_LOCALITY_NAME",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" is missing a name.`,
      });
    }

    if (!VALID_LOCALITY_TYPES.has(loc.type)) {
      issues.push({
        severity: "error",
        code: "INVALID_LOCALITY_TYPE",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" has invalid type "${String(loc.type)}".`,
      });
    }

    if (loc.postalCode !== undefined && !/^\d{5}$/.test(loc.postalCode)) {
      issues.push({
        severity: "error",
        code: "INVALID_POSTAL_CODE",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" has invalid 5-digit postalCode "${loc.postalCode}".`,
      });
    }

    if (loc.coordinates !== undefined) {
      const { latitude, longitude } = loc.coordinates;
      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        issues.push({
          severity: "error",
          code: "INVALID_COORDINATES",
          entityType: "locality",
          entityId: loc.id,
          message: `Locality "${loc.id}" has invalid coordinates.`,
        });
      }
    }

    if (!loc.source?.trim() || !loc.verificationDate?.trim()) {
      issues.push({
        severity: "warning",
        code: "MISSING_LOCALITY_PROVENANCE",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" (${loc.name}) is missing source or verificationDate.`,
      });
    }

    const muni = municipalityMap.get(loc.municipalityId);
    if (!muni) {
      issues.push({
        severity: "error",
        code: "INVALID_MUNICIPALITY_REFERENCE",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" (${loc.name}) references unknown municipalityId "${loc.municipalityId}".`,
      });
    } else {
      if (muni.districtId !== loc.districtId) {
        issues.push({
          severity: "error",
          code: "MISMATCHED_DISTRICT_REFERENCE",
          entityType: "locality",
          entityId: loc.id,
          message: `Locality "${loc.id}" districtId "${loc.districtId}" does not match municipality's districtId "${muni.districtId}".`,
        });
      }
      if (muni.provinceId !== loc.provinceId) {
        issues.push({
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
        issues.push({
          severity: "error",
          code: "INVALID_WARD_NUMBER",
          entityType: "locality",
          entityId: loc.id,
          message: `Locality "${loc.id}" has wardNumber ${loc.wardNumber} outside municipality "${muni.name}" range 1..${muni.wardCount}.`,
        });
      }
    }

    if (!loc.nameNp?.trim()) {
      issues.push({
        severity: "warning",
        code: "MISSING_LOCALITY_NEPALI_NAME",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" (${loc.name}) does not have a Nepali name yet.`,
      });
    }

    if (loc.verificationStatus !== "verified") {
      issues.push({
        severity: "warning",
        code: "UNVERIFIED_LOCALITY",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" (${loc.name}) is marked as unverified.`,
      });
    }

    if (loc.wardNumber === undefined) {
      issues.push({
        severity: "info",
        code: "LOCALITY_MISSING_WARD_NUMBER",
        entityType: "locality",
        entityId: loc.id,
        message: `Locality "${loc.id}" (${loc.name}) does not specify an optional wardNumber.`,
      });
    }
  }

  return issues;
}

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
  const { issues: provIssues, provinceMap } = validateProvinces(
    bundle.provinces,
    bundle.country.id,
  );
  const { issues: distIssues, districtMap } = validateDistricts(
    bundle.districts,
    provinceMap,
  );
  const { issues: muniIssues, municipalityMap, totalWards } =
    validateMunicipalities(bundle.municipalities, provinceMap, districtMap);
  const locIssues = validateLocalities(bundle.localities, municipalityMap);
  const countryIssues = validateCountry(bundle.country, {
    provinces: bundle.provinces.length,
    districts: bundle.districts.length,
    municipalities: bundle.municipalities.length,
    wards: totalWards,
  });

  const allIssues = [
    ...countryIssues,
    ...provIssues,
    ...distIssues,
    ...muniIssues,
    ...locIssues,
  ].map(classifyIssue);

  const errors = allIssues.filter((i) => i.severity === "error");
  const warnings = allIssues.filter((i) => i.severity === "warning");
  const infos = allIssues.filter((i) => i.severity === "info");

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    infos,
    summary: {
      provinces: bundle.provinces.length,
      districts: bundle.districts.length,
      municipalities: bundle.municipalities.length,
      wards: totalWards,
      localities: bundle.localities.length,
    },
  };
}
