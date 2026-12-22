import districts from "../data/districts.js";
import type { District, DistrictFilter } from "../types/index.js";
import {
  applyPagination,
  expandSearchQueries,
  normalizeGeoText,
  normalizeKey,
  normalizeText,
} from "../utils/normalize.js";
import { getProvinceByName } from "./province.js";

const districtByIdMap = new Map<string, District>();
const districtsByProvinceId = new Map<string, District[]>();

for (const d of districts) {
  districtByIdMap.set(d.id.toUpperCase(), d);
  const provKey = d.provinceId.toUpperCase();
  const list = districtsByProvinceId.get(provKey);
  if (list) list.push(d);
  else districtsByProvinceId.set(provKey, [d]);
}

/**
 * Returns districts, optionally filtered by `provinceId`, `provinceName`, or `ecologicalBelt`.
 */
export function getDistricts(filter?: DistrictFilter): District[] {
  let result: readonly District[] = districts;

  if (filter?.provinceId !== undefined) {
    if (typeof filter.provinceId !== "string") return [];
    result = districtsByProvinceId.get(filter.provinceId.trim().toUpperCase()) ?? [];
  } else if (filter?.provinceName !== undefined) {
    const prov = getProvinceByName(filter.provinceName);
    if (!prov) return [];
    result = districtsByProvinceId.get(prov.id.toUpperCase()) ?? [];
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
  if (typeof id !== "string" || !id.trim()) return undefined;
  return districtByIdMap.get(id.trim().toUpperCase());
}

/**
 * Looks up a district by English or Nepali name (case-insensitive).
 * Handles spacing variations such as `"Eastern Rukum"` / `"EasternRukum"`.
 */
export function getDistrictByName(name: string): District | undefined {
  const norm = normalizeText(name);
  if (!norm) return undefined;
  const queries = expandSearchQueries(norm);
  const geoNorm = normalizeGeoText(name);
  const keyNorm = normalizeKey(geoNorm);

  return districts.find((d) => {
    const en = normalizeText(d.name);
    const np = normalizeText(d.nameNp);
    if (queries.includes(en) || queries.includes(np)) return true;
    if (keyNorm && normalizeKey(d.name) === keyNorm) return true;
    return normalizeGeoText(d.name) === geoNorm || normalizeGeoText(d.nameNp) === geoNorm;
  });
}
