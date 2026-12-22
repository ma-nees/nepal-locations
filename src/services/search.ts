import districts from "../data/districts.js";
import localities from "../data/localities.js";
import municipalities from "../data/municipalities.js";
import provinces from "../data/provinces.js";
import type {
  LocationEntityType,
  SearchOptions,
  SearchResultItem,
} from "../types/index.js";
import {
  applyPagination,
  expandSearchQueries,
  normalizeText,
} from "../utils/normalize.js";

function computeScore(
  queries: readonly string[],
  candidates: Array<string | undefined>,
): number {
  let best = 0;
  for (const raw of candidates) {
    if (!raw) continue;
    const val = normalizeText(raw);
    if (!val) continue;
    for (const query of queries) {
      if (val === query) return 100;
      if (val.startsWith(query)) best = Math.max(best, 80);
      else if (val.includes(query)) best = Math.max(best, 60);
    }
  }
  return best;
}

/**
 * Searches across Nepal's provinces, districts, municipalities, and localities
 * in both English and Nepali (case-insensitive), including common abbreviations
 * and Romanized spelling variants (e.g. "Ktm", "Pkr", "Boudha", "Gaupalika").
 */
export function searchLocations(
  query: string,
  options?: SearchOptions,
): SearchResultItem[] {
  const q = normalizeText(query);
  if (!q) return [];
  const queries = expandSearchQueries(q);

  const includeLocalities = options?.includeLocalities ?? true;
  const allowedTypes = new Set<LocationEntityType>(
    options?.types ??
      (includeLocalities
        ? ["province", "district", "municipality", "locality"]
        : ["province", "district", "municipality"]),
  );

  const provinceFilter = options?.provinceId?.trim().toUpperCase();
  const districtFilter = options?.districtId?.trim().toUpperCase();
  const municipalityFilter = options?.municipalityId?.trim().toUpperCase();

  const results: SearchResultItem[] = [];

  if (
    allowedTypes.has("province") &&
    !options?.administrativeType &&
    !districtFilter &&
    !municipalityFilter
  ) {
    for (const p of provinces) {
      if (provinceFilter && p.id.toUpperCase() !== provinceFilter) continue;
      const score = computeScore(queries, [p.name, p.nameNp, p.headquarters, p.headquartersNp]);
      if (score > 0) {
        results.push({
          id: p.id,
          entityType: "province",
          name: p.name,
          nameNp: p.nameNp,
          provinceId: p.id,
          score,
        });
      }
    }
  }

  if (
    allowedTypes.has("district") &&
    !options?.administrativeType &&
    !municipalityFilter
  ) {
    for (const d of districts) {
      if (provinceFilter && d.provinceId.toUpperCase() !== provinceFilter) continue;
      if (districtFilter && d.id.toUpperCase() !== districtFilter) continue;
      const score = computeScore(queries, [d.name, d.nameNp, d.headquarters, d.headquartersNp]);
      if (score > 0) {
        results.push({
          id: d.id,
          entityType: "district",
          name: d.name,
          nameNp: d.nameNp,
          provinceId: d.provinceId,
          districtId: d.id,
          score,
        });
      }
    }
  }

  if (allowedTypes.has("municipality")) {
    for (const m of municipalities) {
      if (provinceFilter && m.provinceId.toUpperCase() !== provinceFilter) continue;
      if (districtFilter && m.districtId.toUpperCase() !== districtFilter) continue;
      if (municipalityFilter && m.id.toUpperCase() !== municipalityFilter) continue;
      if (options?.administrativeType && m.type !== options.administrativeType) continue;

      const score = computeScore(queries, [m.name, m.nameNp, m.shortName, m.shortNameNp]);
      if (score > 0) {
        results.push({
          id: m.id,
          entityType: "municipality",
          name: m.name,
          nameNp: m.nameNp,
          provinceId: m.provinceId,
          districtId: m.districtId,
          municipalityId: m.id,
          administrativeType: m.type,
          score,
        });
      }
    }
  }

  if (allowedTypes.has("locality") && !options?.administrativeType) {
    for (const l of localities) {
      if (provinceFilter && l.provinceId.toUpperCase() !== provinceFilter) continue;
      if (districtFilter && l.districtId.toUpperCase() !== districtFilter) continue;
      if (municipalityFilter && l.municipalityId.toUpperCase() !== municipalityFilter) continue;

      const score = computeScore(queries, [l.name, l.nameNp]);
      if (score > 0) {
        results.push({
          id: l.id,
          entityType: "locality",
          name: l.name,
          nameNp: l.nameNp,
          provinceId: l.provinceId,
          districtId: l.districtId,
          municipalityId: l.municipalityId,
          localityType: l.type,
          verificationStatus: l.verificationStatus,
          score,
        });
      }
    }
  }

  results.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return applyPagination(results, options);
}
