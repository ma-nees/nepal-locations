import districts from "../data/districts.js";
import type { District, DistrictFilter } from "../types/index.js";
import {
  applyPagination,
  normalizeGeoText,
  normalizeKey,
  normalizeText,
} from "../utils/normalize.js";
import { getProvinceByName } from "./province.js";

const districtByIdMap = new Map<string, District>(
  districts.map((d) => [d.id.toUpperCase(), d]),
);

/**
 * Returns districts, optionally filtered by `provinceId` or `provinceName` and paginated.
 */
export function getDistricts(filter?: DistrictFilter): District[] {
  let result: readonly District[] = districts;

  if (filter?.provinceId !== undefined) {
    const targetId = filter.provinceId.trim().toUpperCase();
    result = result.filter((d) => d.provinceId.toUpperCase() === targetId);
  } else if (filter?.provinceName !== undefined) {
    const prov = getProvinceByName(filter.provinceName);
    if (!prov) return [];
    result = result.filter((d) => d.provinceId === prov.id);
  }

  if (filter?.ecologicalBelt !== undefined) {
    result = result.filter((d) => d.ecologicalBelt === filter.ecologicalBelt);
  }

  return applyPagination(result, filter);
}

/**
 * Looks up a district by its standardized ID (e.g. `"NP-D27"`).
 */
export function getDistrictById(id: string): District | undefined {
  if (!id || !id.trim()) return undefined;
  return districtByIdMap.get(id.trim().toUpperCase());
}

/**
 * Looks up a district by English or Nepali name (case-insensitive).
 * Handles spacing variations such as `"Eastern Rukum"` / `"EasternRukum"`.
 */
export function getDistrictByName(name: string): District | undefined {
  const norm = normalizeText(name);
  if (!norm) return undefined;
  const geoNorm = normalizeGeoText(name);
  const keyNorm = normalizeKey(geoNorm);

  return districts.find((d) => {
    const en = normalizeText(d.name);
    const np = normalizeText(d.nameNp);
    if (en === norm || np === norm) return true;
    if (keyNorm && normalizeKey(d.name) === keyNorm) return true;
    return normalizeGeoText(d.name) === geoNorm || normalizeGeoText(d.nameNp) === geoNorm;
  });
}
