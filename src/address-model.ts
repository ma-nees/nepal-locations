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
  Coordinates,
  CoordinateValidationOptions,
  CoordinateValidationResult,
  DetailedReverseGeocodeResult,
  District,
  Locality,
  Municipality,
  NepalAddress,
  NepalAddressInput,
  NominatimAddress,
  Province,
  ReverseGeocodeCandidate,
  ReverseGeocodeLevelMatch,
  ReverseGeocodeResult,
} from "./types/index.js";
import {
  expandSearchQueries,
  normalizeGeoText,
  normalizeText,
} from "./utils/normalize.js";

/**
 * Approximate geographic bounding envelope of Nepal (WGS84).
 * NOTE: This is a rectangular envelope, NOT the exact political border polygon.
 */
export const NEPAL_APPROXIMATE_BOUNDS = Object.freeze({
  minLat: 26.347,
  maxLat: 30.447,
  minLng: 80.058,
  maxLng: 88.201,
});

/**
 * Validates geographic coordinates globally and optionally against Nepal's
 * approximate bounding envelope.
 */
export function validateCoordinates(
  coordinates: Coordinates | null | undefined,
  options?: CoordinateValidationOptions,
): CoordinateValidationResult {
  if (!coordinates || typeof coordinates !== "object") {
    return {
      globallyValid: false,
      withinNepalBounds: false,
      valid: false,
      message: "Coordinates object is missing or invalid.",
    };
  }

  const { latitude, longitude } = coordinates;
  const globallyValid =
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  if (!globallyValid) {
    return {
      globallyValid: false,
      withinNepalBounds: false,
      valid: false,
      message:
        "Coordinates must contain finite latitude (-90..90) and longitude (-180..180).",
    };
  }

  if (options?.bounds !== undefined) {
    const b = options.bounds;
    if (
      !b ||
      typeof b !== "object" ||
      typeof b.minLat !== "number" ||
      typeof b.maxLat !== "number" ||
      typeof b.minLng !== "number" ||
      typeof b.maxLng !== "number" ||
      !Number.isFinite(b.minLat) ||
      !Number.isFinite(b.maxLat) ||
      !Number.isFinite(b.minLng) ||
      !Number.isFinite(b.maxLng) ||
      b.minLat < -90 ||
      b.maxLat > 90 ||
      b.minLat > b.maxLat ||
      b.minLng < -180 ||
      b.maxLng > 180 ||
      b.minLng > b.maxLng
    ) {
      return {
        globallyValid: true,
        withinNepalBounds: false,
        valid: false,
        message:
          "Invalid custom coordinate bounds: minLat/maxLat must be finite within [-90, 90] (minLat <= maxLat) and minLng/maxLng within [-180, 180] (minLng <= maxLng).",
      };
    }
  }

  const bounds = options?.bounds ?? NEPAL_APPROXIMATE_BOUNDS;
  const withinNepalBounds =
    latitude >= bounds.minLat &&
    latitude <= bounds.maxLat &&
    longitude >= bounds.minLng &&
    longitude <= bounds.maxLng;

  if (options?.requireNepalBounds && !withinNepalBounds) {
    return {
      globallyValid: true,
      withinNepalBounds: false,
      valid: false,
      message: `Coordinates (${latitude}, ${longitude}) fall outside Nepal's approximate bounding envelope (${bounds.minLat}..${bounds.maxLat}, ${bounds.minLng}..${bounds.maxLng}).`,
    };
  }

  return {
    globallyValid: true,
    withinNepalBounds,
    valid: true,
    ...(options?.checkNepalBounds && !withinNepalBounds
      ? {
          message:
            "Coordinates are globally valid but fall outside Nepal's approximate bounding envelope.",
        }
      : {}),
  };
}

/**
 * Validates and resolves a structured Nepal address against the official administrative hierarchy.
 */
export function validateAddress(
  input: NepalAddressInput,
  options?: { requireNepalBounds?: boolean },
): AddressValidationResult {
  const errors: AddressValidationIssue[] = [];

  if (!input || typeof input !== "object") {
    return {
      valid: false,
      errors: [
        {
          field: "input",
          code: "INVALID_INPUT",
          message: "Address input must be an object.",
        },
      ],
    };
  }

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
    const coordCheck = validateCoordinates(input.coordinates, {
      requireNepalBounds: options?.requireNepalBounds,
    });
    if (!coordCheck.valid) {
      errors.push({
        field: "coordinates",
        code: coordCheck.globallyValid
          ? "COORDINATES_OUTSIDE_NEPAL"
          : "INVALID_COORDINATES",
        message: coordCheck.message ?? "Invalid coordinates.",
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
export function createNepalAddress(
  input: NepalAddressInput,
  options?: { requireNepalBounds?: boolean },
): NepalAddress {
  const result = validateAddress(input, options);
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
 * Detailed offline reverse-geocode matcher against Nepal's administrative hierarchy.
 *
 * Heuristic confidence formula (NOT a statistical probability):
 * - Per-level score: 1.0 exact, 0.85 verified alias, 0.6 unambiguous fuzzy, 0.3 ambiguous, 0.0 unmatched.
 * - Aggregate confidence: 0.3 if any level (province, district, municipality, locality) is ambiguous;
 *   otherwise `Math.min(...)` across all matched levels, or 0.0 if no level matched.
 */
export function matchReverseGeocodeDetailed(
  address: NominatimAddress,
): DetailedReverseGeocodeResult {
  const emptyLevel: ReverseGeocodeLevelMatch = {
    matched: false,
    ambiguous: false,
    method: "none",
    confidence: 0,
  };

  if (!address || typeof address !== "object") {
    return {
      matched: {},
      unmatched: {},
      ambiguous: {
        province: false,
        district: false,
        municipality: false,
        locality: false,
      },
      levels: {
        province: { ...emptyLevel },
        district: { ...emptyLevel },
        municipality: { ...emptyLevel },
        locality: { ...emptyLevel },
      },
      candidates: [],
      matchMethod: "none",
      confidence: 0,
      missingFields: ["state", "district", "city", "tole", "street"],
      legacy: {
        province: "",
        district: "",
        municipality: "",
        tole: "",
        street: "",
      },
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
  const streetStr = streetParts.join(" ");

  const missingFields: Array<"state" | "district" | "city" | "tole" | "street"> = [];
  if (!stateRaw) missingFields.push("state");
  if (!districtRaw) missingFields.push("district");
  if (!cityRaw) missingFields.push("city");
  if (!toleRaw) missingFields.push("tole");
  if (!streetStr) missingFields.push("street");

  const normState = normalizeGeoText(stateRaw);
  const normDistrict = normalizeGeoText(districtRaw);
  const normCity = normalizeGeoText(cityRaw);

  const allProvinces = getProvinces();
  const candidates: ReverseGeocodeCandidate[] = [];

  // 1. Province matching (independent level state)
  let matchedProvince: Province | undefined;
  let ambiguousProvince = false;
  let provinceMethod: "exact" | "alias" | "fuzzy" | "none" = "none";
  if (normState) {
    const exactProvs = allProvinces.filter(
      (p) =>
        normalizeGeoText(p.name) === normState ||
        normalizeGeoText(p.nameNp) === normState,
    );
    if (exactProvs.length === 1) {
      matchedProvince = exactProvs[0];
      provinceMethod = "exact";
    } else if (exactProvs.length > 1) {
      ambiguousProvince = true;
      for (const p of exactProvs) {
        candidates.push({
          entityType: "province",
          id: p.id,
          name: p.name,
          nameNp: p.nameNp,
        });
      }
    } else if (normState.length >= 4) {
      const fuzzyProvs = allProvinces.filter((p) => {
        const np = normalizeGeoText(p.name);
        return normState.includes(np) || np.includes(normState);
      });
      if (fuzzyProvs.length === 1) {
        matchedProvince = fuzzyProvs[0];
        provinceMethod = "fuzzy";
      } else if (fuzzyProvs.length > 1) {
        ambiguousProvince = true;
        for (const p of fuzzyProvs) {
          candidates.push({
            entityType: "province",
            id: p.id,
            name: p.name,
            nameNp: p.nameNp,
          });
        }
      }
    }
  }

  // 2. District matching (independent level state)
  let matchedDistrict: District | undefined;
  let ambiguousDistrict = false;
  let districtMethod: "exact" | "alias" | "fuzzy" | "none" = "none";
  const searchProvinces = matchedProvince ? [matchedProvince] : allProvinces;

  if (normDistrict) {
    const districtQueries = expandSearchQueries(normDistrict);
    const exactDists: District[] = [];
    const aliasDists: District[] = [];
    const fuzzyDists: District[] = [];

    for (const prov of searchProvinces) {
      for (const d of getDistricts({ provinceId: prov.id })) {
        const ndEn = normalizeGeoText(d.name);
        const ndNp = normalizeGeoText(d.nameNp);
        if (ndEn === normDistrict || ndNp === normDistrict) {
          exactDists.push(d);
        } else if (districtQueries.some((q) => ndEn === q || ndNp === q)) {
          aliasDists.push(d);
        } else if (
          normDistrict.length >= 4 &&
          (normDistrict.includes(ndEn) || ndEn.includes(normDistrict))
        ) {
          fuzzyDists.push(d);
        }
      }
    }

    const chosenDists =
      exactDists.length > 0
        ? exactDists
        : aliasDists.length > 0
          ? aliasDists
          : fuzzyDists;

    if (chosenDists.length === 1) {
      matchedDistrict = chosenDists[0];
      if (matchedDistrict && !matchedProvince) {
        matchedProvince = getProvinceById(matchedDistrict.provinceId);
      }
      districtMethod =
        exactDists.length === 1
          ? "exact"
          : aliasDists.length === 1
            ? "alias"
            : "fuzzy";
    } else if (chosenDists.length > 1) {
      ambiguousDistrict = true;
      for (const d of chosenDists) {
        candidates.push({
          entityType: "district",
          id: d.id,
          name: d.name,
          nameNp: d.nameNp,
        });
      }
    }
  }

  // 3. Municipality matching (independent level state)
  let matchedMunicipality: Municipality | undefined;
  let ambiguousMunicipality = false;
  let municipalityMethod: "exact" | "alias" | "fuzzy" | "none" = "none";

  if (normCity) {
    const cityQueries = expandSearchQueries(normCity);
    const candidateDistricts = matchedDistrict
      ? [matchedDistrict]
      : matchedProvince
        ? getDistricts({ provinceId: matchedProvince.id })
        : getDistricts();

    const exactMunis: Municipality[] = [];
    const aliasMunis: Municipality[] = [];
    const fuzzyMunis: Municipality[] = [];

    for (const dist of candidateDistricts) {
      for (const m of getMunicipalities({ districtId: dist.id })) {
        const nmEn = normalizeGeoText(m.shortName);
        const nmNp = normalizeGeoText(m.shortNameNp);
        if (nmEn === normCity || nmNp === normCity) {
          exactMunis.push(m);
        } else if (cityQueries.some((q) => nmEn === q || nmNp === q)) {
          aliasMunis.push(m);
        } else if (
          normCity.length >= 4 &&
          nmEn.length >= 4 &&
          (normCity.includes(nmEn) || nmEn.includes(normCity))
        ) {
          fuzzyMunis.push(m);
        }
      }
    }

    const chosenMunis =
      exactMunis.length > 0
        ? exactMunis
        : aliasMunis.length > 0
          ? aliasMunis
          : fuzzyMunis;

    if (chosenMunis.length === 1) {
      matchedMunicipality = chosenMunis[0];
      if (matchedMunicipality) {
        if (!matchedDistrict) {
          matchedDistrict = getDistrictById(matchedMunicipality.districtId);
        }
        if (!matchedProvince && matchedDistrict) {
          matchedProvince = getProvinceById(matchedDistrict.provinceId);
        }
        municipalityMethod =
          exactMunis.length === 1
            ? "exact"
            : aliasMunis.length === 1
              ? "alias"
              : "fuzzy";
      }
    } else if (chosenMunis.length > 1) {
      ambiguousMunicipality = true;
      for (const m of chosenMunis) {
        candidates.push({
          entityType: "municipality",
          id: m.id,
          name: m.name,
          nameNp: m.nameNp,
        });
      }
    }
  }

  // 4. Locality matching within matched municipality (candidate-based, exact > alias > fuzzy)
  let matchedLocality: Locality | undefined;
  let ambiguousLocality = false;
  let localityMethod: "exact" | "alias" | "fuzzy" | "none" = "none";
  if (matchedMunicipality && toleRaw) {
    const nTole = normalizeGeoText(toleRaw);
    const toleQueries = expandSearchQueries(nTole);
    const munLocalities = getLocalities({
      municipalityId: matchedMunicipality.id,
    });

    const exactLocs: Locality[] = [];
    const aliasLocs: Locality[] = [];
    const fuzzyLocs: Locality[] = [];

    for (const l of munLocalities) {
      const ntEn = normalizeGeoText(l.name);
      const ntNp = l.nameNp ? normalizeGeoText(l.nameNp) : "";
      if ((nTole && ntEn === nTole) || (ntNp && ntNp === nTole)) {
        exactLocs.push(l);
      } else if (
        toleQueries.some(
          (q) => ntEn === q || (ntNp.length > 0 && ntNp === q),
        )
      ) {
        aliasLocs.push(l);
      } else if (
        nTole.length >= 4 &&
        ntEn.length >= 4 &&
        (nTole.includes(ntEn) || ntEn.includes(nTole))
      ) {
        fuzzyLocs.push(l);
      }
    }

    const chosenLocs =
      exactLocs.length > 0
        ? exactLocs
        : aliasLocs.length > 0
          ? aliasLocs
          : fuzzyLocs;

    if (chosenLocs.length === 1) {
      matchedLocality = chosenLocs[0];
      localityMethod =
        exactLocs.length === 1
          ? "exact"
          : aliasLocs.length === 1
            ? "alias"
            : "fuzzy";
    } else if (chosenLocs.length > 1) {
      ambiguousLocality = true;
      for (const l of chosenLocs) {
        candidates.push({
          entityType: "locality",
          id: l.id,
          name: l.name,
          ...(l.nameNp ? { nameNp: l.nameNp } : {}),
        });
      }
    }
  }

  const scoreLevel = (
    matched: boolean,
    ambiguous: boolean,
    method: "exact" | "alias" | "fuzzy" | "none",
  ): ReverseGeocodeLevelMatch => {
    let confidence = 0;
    if (ambiguous) confidence = 0.3;
    else if (method === "exact") confidence = 1.0;
    else if (method === "alias") confidence = 0.85;
    else if (method === "fuzzy") confidence = 0.6;
    return { matched, ambiguous, method, confidence };
  };

  const levels = {
    province: scoreLevel(
      Boolean(matchedProvince),
      ambiguousProvince,
      provinceMethod,
    ),
    district: scoreLevel(
      Boolean(matchedDistrict),
      ambiguousDistrict,
      districtMethod,
    ),
    municipality: scoreLevel(
      Boolean(matchedMunicipality),
      ambiguousMunicipality,
      municipalityMethod,
    ),
    locality: scoreLevel(
      Boolean(matchedLocality),
      ambiguousLocality,
      localityMethod,
    ),
  };

  const activeMethods = [
    provinceMethod,
    districtMethod,
    municipalityMethod,
    localityMethod,
  ].filter((m) => m !== "none");

  let matchMethod: "exact" | "alias" | "fuzzy" | "none" = "none";
  if (activeMethods.includes("fuzzy")) matchMethod = "fuzzy";
  else if (activeMethods.includes("alias")) matchMethod = "alias";
  else if (activeMethods.includes("exact")) matchMethod = "exact";

  const anyAmbiguous =
    ambiguousProvince ||
    ambiguousDistrict ||
    ambiguousMunicipality ||
    ambiguousLocality;

  const activeScores = [
    levels.province,
    levels.district,
    levels.municipality,
    levels.locality,
  ]
    .filter((l) => l.matched || l.ambiguous)
    .map((l) => l.confidence);

  const confidence = anyAmbiguous
    ? 0.3
    : activeScores.length > 0
      ? Math.min(...activeScores)
      : 0;

  const provinceName = matchedProvince?.name ?? stateRaw;
  const districtName =
    matchedDistrict?.name ??
    (districtRaw ? districtRaw.replace(/\s*District$/i, "").trim() : "");
  const municipalityName = matchedMunicipality?.name ?? cityRaw;
  const toleName = matchedLocality?.name ?? toleRaw;

  const legacy: ReverseGeocodeResult = {
    province: provinceName,
    district: districtName,
    municipality: municipalityName,
    tole: toleName,
    street: streetStr,
    provinceId: matchedProvince?.id,
    districtId: matchedDistrict?.id,
    municipalityId: matchedMunicipality?.id,
    ...(anyAmbiguous ? { ambiguous: true } : {}),
    ...(matchMethod !== "none" ? { matchedBy: matchMethod } : {}),
  };

  return {
    matched: {
      province: matchedProvince,
      district: matchedDistrict,
      municipality: matchedMunicipality,
      locality: matchedLocality,
      tole: matchedLocality?.name,
      street: streetStr || undefined,
    },
    unmatched: {
      ...(!matchedProvince && stateRaw ? { state: stateRaw } : {}),
      ...(!matchedDistrict && districtRaw ? { district: districtRaw } : {}),
      ...(!matchedMunicipality && cityRaw ? { city: cityRaw } : {}),
      ...(!matchedLocality && toleRaw ? { tole: toleRaw } : {}),
    },
    ambiguous: {
      province: ambiguousProvince,
      district: ambiguousDistrict,
      municipality: ambiguousMunicipality,
      locality: ambiguousLocality,
    },
    levels,
    candidates,
    matchMethod,
    confidence,
    missingFields,
    legacy,
  };
}

/**
 * Matches a Nominatim reverse-geocode address payload to Nepal's administrative hierarchy.
 * Preserves backward-compatible `ReverseGeocodeResult` shape while surfacing ambiguity and match method.
 */
export function matchReverseGeocodeToNepal(
  address: NominatimAddress,
): ReverseGeocodeResult {
  return matchReverseGeocodeDetailed(address).legacy;
}
