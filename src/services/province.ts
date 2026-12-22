import { provinces } from "../data/provinces.js";
import type { Province } from "../types/index.js";
import { normalizeGeoText, normalizeText } from "../utils/normalize.js";

const provinceByIdMap = new Map<string, Province>(
  provinces.map((p) => [p.id.toUpperCase(), p]),
);

/**
 * Returns all 7 provinces of Nepal in official province order (1–7).
 */
export function getProvinces(): Province[] {
  return [...provinces];
}

/**
 * Looks up a province by its standardized ID (e.g. `"NP-P3"`).
 */
export function getProvinceById(id: string): Province | undefined {
  if (!id || !id.trim()) return undefined;
  return provinceByIdMap.get(id.trim().toUpperCase());
}

/**
 * Looks up a province by English or Nepali name (case-insensitive).
 * Supports both full names (`"Bagmati Province"`) and short names (`"Bagmati"`, `"बागमती"`).
 */
export function getProvinceByName(name: string): Province | undefined {
  const norm = normalizeText(name);
  if (!norm) return undefined;
  const geoNorm = normalizeGeoText(name);

  return provinces.find((p) => {
    const en = normalizeText(p.name);
    const np = normalizeText(p.nameNp);
    return (
      en === norm ||
      np === norm ||
      normalizeGeoText(p.name) === geoNorm ||
      normalizeGeoText(p.nameNp) === geoNorm
    );
  });
}
