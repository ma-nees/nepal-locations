import { municipalities } from "../data/municipalities.js";
import type { Municipality, MunicipalityFilter } from "../types/index.js";
import {
  applyPagination,
  normalizeGeoText,
  normalizeText,
} from "../utils/normalize.js";
import { getDistrictByName } from "./district.js";

const municipalityByIdMap = new Map<string, Municipality>(
  municipalities.map((m) => [m.id.toUpperCase(), m]),
);

/**
 * Returns local government units (Metropolitan, Sub-Metropolitan, Municipality, Rural Municipality),
 * optionally filtered by `districtId`, `districtName`, `provinceId`, or `type`.
 */
export function getMunicipalities(
  filter?: MunicipalityFilter,
): Municipality[] {
  let result: readonly Municipality[] = municipalities;

  if (filter?.districtId !== undefined) {
    const targetDist = filter.districtId.trim().toUpperCase();
    result = result.filter((m) => m.districtId.toUpperCase() === targetDist);
  } else if (filter?.districtName !== undefined) {
    const dist = getDistrictByName(filter.districtName);
    if (!dist) return [];
    result = result.filter((m) => m.districtId === dist.id);
  }

  if (filter?.provinceId !== undefined) {
    const targetProv = filter.provinceId.trim().toUpperCase();
    result = result.filter((m) => m.provinceId.toUpperCase() === targetProv);
  }

  if (filter?.type !== undefined) {
    result = result.filter((m) => m.type === filter.type);
  }

  return applyPagination(result, filter);
}

/**
 * Looks up a local government unit by its standardized ID (e.g. `"NP-M2706"`).
 */
export function getMunicipalityById(id: string): Municipality | undefined {
  if (!id || !id.trim()) return undefined;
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
