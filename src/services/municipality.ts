import municipalities from "../data/municipalities.js";
import type { Municipality, MunicipalityFilter } from "../types/index.js";
import {
  applyPagination,
  normalizeGeoText,
  normalizeText,
} from "../utils/normalize.js";
import { getDistrictByName } from "./district.js";

const municipalityByIdMap = new Map<string, Municipality>();
const municipalitiesByDistrictId = new Map<string, Municipality[]>();
const municipalitiesByProvinceId = new Map<string, Municipality[]>();

for (const m of municipalities) {
  municipalityByIdMap.set(m.id.toUpperCase(), m);

  const distKey = m.districtId.toUpperCase();
  const distList = municipalitiesByDistrictId.get(distKey);
  if (distList) distList.push(m);
  else municipalitiesByDistrictId.set(distKey, [m]);

  const provKey = m.provinceId.toUpperCase();
  const provList = municipalitiesByProvinceId.get(provKey);
  if (provList) provList.push(m);
  else municipalitiesByProvinceId.set(provKey, [m]);
}

/**
 * Returns local government units (Metropolitan, Sub-Metropolitan, Municipality, Rural Municipality),
 * optionally filtered by `districtId`, `districtName`, `provinceId`, or `type`.
 */
export function getMunicipalities(
  filter?: MunicipalityFilter,
): Municipality[] {
  let result: readonly Municipality[] = municipalities;

  if (filter?.districtId !== undefined) {
    if (typeof filter.districtId !== "string") return [];
    result =
      municipalitiesByDistrictId.get(filter.districtId.trim().toUpperCase()) ??
      [];
    if (filter.provinceId !== undefined) {
      if (typeof filter.provinceId !== "string") return [];
      const targetProv = filter.provinceId.trim().toUpperCase();
      result = result.filter((m) => m.provinceId.toUpperCase() === targetProv);
    }
  } else if (filter?.districtName !== undefined) {
    const dist = getDistrictByName(filter.districtName);
    if (!dist) return [];
    result = municipalitiesByDistrictId.get(dist.id.toUpperCase()) ?? [];
    if (filter.provinceId !== undefined) {
      if (typeof filter.provinceId !== "string") return [];
      const targetProv = filter.provinceId.trim().toUpperCase();
      result = result.filter((m) => m.provinceId.toUpperCase() === targetProv);
    }
  } else if (filter?.provinceId !== undefined) {
    if (typeof filter.provinceId !== "string") return [];
    result =
      municipalitiesByProvinceId.get(filter.provinceId.trim().toUpperCase()) ??
      [];
  }

  if (filter?.type !== undefined) {
    result = result.filter((m) => m.type === filter.type);
  }

  return applyPagination(result, filter);
}

/**
 * Looks up a local government unit by its standardized ID (e.g. `"NP-M2701"`).
 */
export function getMunicipalityById(id: string): Municipality | undefined {
  if (typeof id !== "string" || !id.trim()) return undefined;
  return municipalityByIdMap.get(id.trim().toUpperCase());
}

/**
 * Finds all local governments matching an English or Nepali name (full or short name).
 * Optionally scoped to a specific `districtId`.
 */
export function getMunicipalitiesByName(
  name: string,
  districtId?: string,
): Municipality[] {
  const norm = normalizeText(name);
  if (!norm) return [];
  const geoNorm = normalizeGeoText(name);

  const pool = districtId
    ? getMunicipalities({ districtId })
    : municipalities;

  return pool.filter((m) => {
    return (
      normalizeText(m.name) === norm ||
      normalizeText(m.nameNp) === norm ||
      normalizeText(m.shortName) === norm ||
      normalizeText(m.shortNameNp) === norm ||
      (geoNorm.length > 0 &&
        (normalizeGeoText(m.name) === geoNorm ||
          normalizeGeoText(m.nameNp) === geoNorm))
    );
  });
}

/**
 * Looks up the first local government matching an English or Nepali name.
 */
export function getMunicipalityByName(
  name: string,
  districtId?: string,
): Municipality | undefined {
  return getMunicipalitiesByName(name, districtId)[0];
}
