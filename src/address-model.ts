import { getCountry } from "./services/country.js";
import {
  getDistrictById,
  getDistrictByName,
  getDistricts,
} from "./services/district.js";
import { getLocalities } from "./services/locality.js";
import {
  getMunicipalities,
  getMunicipalitiesByName,
  getMunicipalityById,
} from "./services/municipality.js";
import {
  getProvinceById,
  getProvinceByName,
  getProvinces,
} from "./services/province.js";
import { getWard } from "./services/ward.js";
import type {
  AddressValidationIssue,
  AddressValidationResult,
  District,
  Locality,
  Municipality,
  NepalAddress,
  NepalAddressInput,
  NominatimAddress,
  Province,
  ReverseGeocodeResult,
} from "./types/index.js";
import {
  expandSearchQueries,
  normalizeGeoText,
  normalizeText,
} from "./utils/normalize.js";

/**
 * Validates and resolves a structured Nepal address against the official administrative hierarchy.
 */
export function validateAddress(
  input: NepalAddressInput,
): AddressValidationResult {
  const errors: AddressValidationIssue[] = [];

  let district: District | undefined;
  if (input.districtId) {
    district = getDistrictById(input.districtId);
    if (!district) {
      errors.push({
        field: "districtId",
        code: "INVALID_DISTRICT_ID",
        message: `Unknown districtId: "${input.districtId}".`,
      });
    }
  } else if (input.districtName) {
    district = getDistrictByName(input.districtName);
    if (!district) {
      errors.push({
        field: "districtName",
        code: "INVALID_DISTRICT_NAME",
        message: `Unknown districtName: "${input.districtName}".`,
      });
    }
  }

  let province: Province | undefined;
  if (input.provinceId) {
    province = getProvinceById(input.provinceId);
    if (!province) {
      errors.push({
        field: "provinceId",
        code: "INVALID_PROVINCE_ID",
        message: `Unknown provinceId: "${input.provinceId}".`,
      });
    }
  } else if (input.provinceName) {
    province = getProvinceByName(input.provinceName);
    if (!province) {
      errors.push({
        field: "provinceName",
        code: "INVALID_PROVINCE_NAME",
        message: `Unknown provinceName: "${input.provinceName}".`,
      });
    }
  } else if (district) {
    province = getProvinceById(district.provinceId);
  }

  if (!province && !input.provinceId && !input.provinceName && !district) {
    errors.push({
      field: "provinceId",
      code: "MISSING_PROVINCE",
      message: "Either provinceId, provinceName, or a valid district is required.",
    });
  }

  if (province && district && district.provinceId !== province.id) {
    errors.push({
      field: "districtId",
      code: "DISTRICT_PROVINCE_MISMATCH",
      message: `District "${district.name}" (${district.id}) does not belong to "${province.name}" (${province.id}).`,
    });
  }

  let municipality: Municipality | undefined;
  if (input.municipalityId) {
    municipality = getMunicipalityById(input.municipalityId);
    if (!municipality) {
      errors.push({
        field: "municipalityId",
        code: "INVALID_MUNICIPALITY_ID",
        message: `Unknown municipalityId: "${input.municipalityId}".`,
      });
    }
  } else if (input.municipalityName) {
    const matches = getMunicipalitiesByName(
      input.municipalityName,
      district?.id,
    );
    if (matches.length === 0) {
      errors.push({
        field: "municipalityName",
        code: "INVALID_MUNICIPALITY_NAME",
        message: `Unknown municipalityName: "${input.municipalityName}".`,
      });
    } else if (matches.length > 1 && !district) {
      errors.push({
        field: "municipalityName",
        code: "AMBIGUOUS_MUNICIPALITY_NAME",
        message: `Multiple municipalities match "${input.municipalityName}". Provide districtId or districtName to disambiguate.`,
      });
    } else {
      municipality = matches[0];
    }
  } else {
    errors.push({
      field: "municipalityId",
      code: "MISSING_MUNICIPALITY",
      message: "Either municipalityId or municipalityName is required.",
    });
  }

  if (municipality) {
    if (!district) {
      district = getDistrictById(municipality.districtId);
    } else if (municipality.districtId !== district.id) {
      errors.push({
        field: "municipalityId",
        code: "MUNICIPALITY_DISTRICT_MISMATCH",
        message: `Municipality "${municipality.name}" (${municipality.id}) does not belong to district "${district.name}" (${district.id}).`,
      });
    }

    if (!province && district) {
      province = getProvinceById(district.provinceId);
    } else if (province && municipality.provinceId !== province.id) {
      errors.push({
        field: "municipalityId",
        code: "MUNICIPALITY_PROVINCE_MISMATCH",
        message: `Municipality "${municipality.name}" (${municipality.id}) does not belong to province "${province.name}" (${province.id}).`,
      });
    }
  }

  if (
    !Number.isInteger(input.wardNumber) ||
    input.wardNumber < 1 ||
    (municipality && input.wardNumber > municipality.wardCount)
  ) {
    errors.push({
      field: "wardNumber",
      code: "INVALID_WARD_NUMBER",
      message: municipality
        ? `Ward number ${input.wardNumber} is invalid for "${municipality.name}" (valid range: 1–${municipality.wardCount}).`
        : `Invalid ward number: ${input.wardNumber}.`,
    });
  }

  if (input.postalCode !== undefined && !/^\d{5}$/.test(input.postalCode.trim())) {
    errors.push({
      field: "postalCode",
      code: "INVALID_POSTAL_CODE",
      message: `Invalid Nepal postal code "${input.postalCode}". Expected a 5-digit code.`,
    });
  }

  if (input.coordinates !== undefined) {
    const { latitude, longitude } = input.coordinates;
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      errors.push({
        field: "coordinates",
        code: "INVALID_COORDINATES",
        message: "Coordinates must contain finite latitude (-90..90) and longitude (-180..180).",
      });
    }
  }

  if (errors.length > 0 || !province || !district || !municipality) {
    return { valid: false, errors };
  }

  const ward = getWard(municipality.id, input.wardNumber);
  const localityText = input.locality?.trim() || undefined;
  let localityRecord: Locality | undefined;

  if (localityText) {
    const normLoc = normalizeText(localityText);
    localityRecord = getLocalities({ municipalityId: municipality.id }).find(
      (l) =>
        normalizeText(l.name) === normLoc ||
        (l.nameNp && normalizeText(l.nameNp) === normLoc),
    );
  }

  const address: NepalAddress = {
    country: getCountry(),
    province,
    district,
    municipality,
    wardNumber: input.wardNumber,
    ward,
    locality: localityText,
    localityRecord,
    street: input.street?.trim() || undefined,
    postalCode:
      input.postalCode?.trim() ||
      localityRecord?.postalCode ||
      municipality.postalCode ||
      district.postalCode,
    coordinates:
      input.coordinates ||
      localityRecord?.coordinates ||
      municipality.coordinates,
  };

  return {
    valid: true,
    address,
    errors: [],
  };
}

/**
 * Builds a validated `NepalAddress` object or throws a descriptive error.
 */
export function createNepalAddress(input: NepalAddressInput): NepalAddress {
  const result = validateAddress(input);
  if (!result.valid || !result.address) {
    const details = result.errors.map((e) => `${e.field}: ${e.message}`).join("; ");
    throw new Error(`Invalid Nepal address: ${details}`);
  }
  return result.address;
}

/**
 * Formats a `NepalAddress` into a clean single-line string in English or Nepali.
 */
export function formatNepalAddress(
  address: NepalAddress,
  options?: {
    locale?: "en" | "np";
    includeCountry?: boolean;
    includePostalCode?: boolean;
  },
): string {
  const locale = options?.locale ?? "en";
  const includeCountry = options?.includeCountry ?? false;
  const includePostalCode = options?.includePostalCode ?? true;

  if (locale === "np") {
    const parts = [
      address.street,
      address.localityRecord?.nameNp ?? address.locality,
      `${address.municipality.nameNp}-${address.ward?.nameNp ?? address.wardNumber}`,
      address.district.nameNp,
      address.province.nameNp,
      includePostalCode && address.postalCode ? address.postalCode : undefined,
      includeCountry ? address.country.nameNp : undefined,
    ].filter(Boolean);
    return parts.join(", ");
  }

  const parts = [
    address.street,
    address.locality,
    `${address.municipality.name}-${address.wardNumber}`,
    address.district.name,
    address.province.name,
    includePostalCode && address.postalCode ? address.postalCode : undefined,
    includeCountry ? address.country.name : undefined,
  ].filter(Boolean);

  return parts.join(", ");
}

/**
 * Matches a Nominatim reverse-geocode address payload to Nepal's administrative hierarchy.
 * Prefers exact matches and verified aliases before fuzzy substring matching,
 * detects ambiguous matches when district context is absent, and never makes network calls.
 */
export function matchReverseGeocodeToNepal(
  address: NominatimAddress,
): ReverseGeocodeResult {
  if (!address || typeof address !== "object") {
    return {
      province: "",
      district: "",
      municipality: "",
      tole: "",
      street: "",
    };
  }

  const safeStr = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

  const stateRaw =
    safeStr(address.state) || safeStr(address.province) || safeStr(address.region);
  const cityRaw =
    safeStr(address.city) ||
    safeStr(address.town) ||
    safeStr(address.municipality) ||
    safeStr(address.village) ||
    safeStr(address.city_district);
  const districtRaw =
    safeStr(address.county) ||
    safeStr(address.state_district) ||
    safeStr(address.district);
  const toleRaw =
    safeStr(address.neighbourhood) ||
    safeStr(address.suburb) ||
    safeStr(address.quarter) ||
    safeStr(address.hamlet) ||
    safeStr(address.locality);
  const streetParts = [safeStr(address.house_number), safeStr(address.road)].filter(
    Boolean,
  );

  const normState = normalizeGeoText(stateRaw);
  const normDistrict = normalizeGeoText(districtRaw);
  const normCity = normalizeGeoText(cityRaw);

  const allProvinces = getProvinces();
  let matchedBy: "exact" | "alias" | "fuzzy" | undefined;
  let ambiguous = false;

  // 1. Match Province (exact first, then fuzzy)
  let matchedProvince = allProvinces.find((prov) => {
    const npEn = normalizeGeoText(prov.name);
    const npNp = normalizeGeoText(prov.nameNp);
    return normState && (npEn === normState || npNp === normState);
  });
  if (matchedProvince) {
    matchedBy = "exact";
  } else if (normState) {
    matchedProvince = allProvinces.find((prov) => {
      const npEn = normalizeGeoText(prov.name);
      return normState.includes(npEn) || npEn.includes(normState);
    });
    if (matchedProvince) matchedBy = "fuzzy";
  }

  // 2. Match District (exact / alias first, then fuzzy)
  let matchedDistrict: District | undefined;
  const searchProvinces = matchedProvince ? [matchedProvince] : allProvinces;

  if (normDistrict) {
    const districtQueries = expandSearchQueries(normDistrict);
    for (const prov of searchProvinces) {
      const provDistricts = getDistricts({ provinceId: prov.id });
      const exact = provDistricts.find((d) => {
        const ndEn = normalizeGeoText(d.name);
        const ndNp = normalizeGeoText(d.nameNp);
        return districtQueries.some((q) => ndEn === q || ndNp === q);
      });
      if (exact) {
        matchedProvince = prov;
        matchedDistrict = exact;
        matchedBy = districtQueries[0] === normDistrict ? "exact" : "alias";
        break;
      }
    }

    if (!matchedDistrict) {
      for (const prov of searchProvinces) {
        const fuzzy = getDistricts({ provinceId: prov.id }).find((d) => {
          const nd = normalizeGeoText(d.name);
          return normDistrict.includes(nd) || nd.includes(normDistrict);
        });
        if (fuzzy) {
          matchedProvince = prov;
          matchedDistrict = fuzzy;
          matchedBy = matchedBy ?? "fuzzy";
          break;
        }
      }
    }
  }

  // 3. Match Municipality / Rural Municipality (exact / alias first, with ambiguity detection)
  let matchedMunicipality: Municipality | undefined;
  if (normCity) {
    const cityQueries = expandSearchQueries(normCity);
    const candidateDistricts = matchedDistrict
      ? [matchedDistrict]
      : matchedProvince
        ? getDistricts({ provinceId: matchedProvince.id })
        : getDistricts();

    const exactMatches: Municipality[] = [];
    const fuzzyMatches: Municipality[] = [];

    for (const dist of candidateDistricts) {
      for (const m of getMunicipalities({ districtId: dist.id })) {
        const nmEn = normalizeGeoText(m.shortName);
        const nmNp = normalizeGeoText(m.shortNameNp);
        if (cityQueries.some((q) => nmEn === q || nmNp === q)) {
          exactMatches.push(m);
        } else if (
          nmEn.length > 0 &&
          (normCity.includes(nmEn) || nmEn.includes(normCity))
        ) {
          fuzzyMatches.push(m);
        }
      }
    }

    const chosenPool = exactMatches.length > 0 ? exactMatches : fuzzyMatches;
    if (chosenPool.length > 1 && !matchedDistrict) {
      ambiguous = true;
    } else if (chosenPool.length >= 1) {
      matchedMunicipality = chosenPool[0];
      if (matchedMunicipality) {
        if (!matchedDistrict) {
          matchedDistrict = getDistrictById(matchedMunicipality.districtId);
        }
        if (!matchedProvince && matchedDistrict) {
          matchedProvince = getProvinceById(matchedDistrict.provinceId);
        }
        matchedBy =
          exactMatches.length > 0
            ? cityQueries[0] === normCity
              ? "exact"
              : "alias"
            : matchedBy ?? "fuzzy";
      }
    }
  }

  const provinceName = matchedProvince?.name ?? stateRaw;
  const districtName =
    matchedDistrict?.name ??
    (districtRaw ? districtRaw.replace(/\s*District$/i, "").trim() : "");
  const municipalityName = matchedMunicipality?.name ?? cityRaw;

  const matchedTole = matchedMunicipality
    ? (getLocalities({ municipalityId: matchedMunicipality.id }).find((l) => {
        const nt = normalizeGeoText(l.name);
        const nTole = normalizeGeoText(toleRaw);
        return nTole && (nTole === nt || nTole.includes(nt) || nt.includes(nTole));
      })?.name ?? toleRaw)
    : toleRaw;

  return {
    province: provinceName,
    district: districtName,
    municipality: municipalityName,
    tole: matchedTole,
    street: streetParts.join(" "),
    provinceId: matchedProvince?.id,
    districtId: matchedDistrict?.id,
    municipalityId: matchedMunicipality?.id,
    ...(ambiguous ? { ambiguous: true } : {}),
    ...(matchedBy ? { matchedBy } : {}),
  };
}
