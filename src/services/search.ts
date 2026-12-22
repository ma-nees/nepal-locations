import districts from "../data/districts.js";
import localities from "../data/localities.js";
import municipalities from "../data/municipalities.js";
import provinces from "../data/provinces.js";
import type {
  LocalGovernmentType,
  LocationEntityType,
  LocalityType,
  SearchOptions,
  SearchResultItem,
  VerificationStatus,
} from "../types/index.js";
import {
  applyPagination,
  expandSearchQueries,
  normalizeText,
} from "../utils/normalize.js";

interface IndexedEntry {
  key: string;
  id: string;
  entityType: LocationEntityType;
  name: string;
  nameNp?: string;
  provinceId: string;
  provinceIdUpper: string;
  districtId?: string;
  districtIdUpper?: string;
  municipalityId?: string;
  municipalityIdUpper?: string;
  administrativeType?: LocalGovernmentType;
  localityType?: LocalityType;
  verificationStatus?: VerificationStatus;
  normalizedCandidates: readonly string[];
}

function buildCandidates(values: Array<string | undefined>): string[] {
  const seen = new Set<string>();
  for (const v of values) {
    if (typeof v !== "string") continue;
    const norm = normalizeText(v);
    if (norm) seen.add(norm);
  }
  return [...seen];
}

const INDEXED_ENTRIES: readonly IndexedEntry[] = [
  ...provinces.map((p) => ({
    key: `province:${p.id}`,
    id: p.id,
    entityType: "province" as const,
    name: p.name,
    nameNp: p.nameNp,
    provinceId: p.id,
    provinceIdUpper: p.id.toUpperCase(),
    normalizedCandidates: buildCandidates([
      p.name,
      p.nameNp,
      p.headquarters,
      p.headquartersNp,
    ]),
  })),
  ...districts.map((d) => ({
    key: `district:${d.id}`,
    id: d.id,
    entityType: "district" as const,
    name: d.name,
    nameNp: d.nameNp,
    provinceId: d.provinceId,
    provinceIdUpper: d.provinceId.toUpperCase(),
    districtId: d.id,
    districtIdUpper: d.id.toUpperCase(),
    normalizedCandidates: buildCandidates([
      d.name,
      d.nameNp,
      d.headquarters,
      d.headquartersNp,
    ]),
  })),
  ...municipalities.map((m) => ({
    key: `municipality:${m.id}`,
    id: m.id,
    entityType: "municipality" as const,
    name: m.name,
    nameNp: m.nameNp,
    provinceId: m.provinceId,
    provinceIdUpper: m.provinceId.toUpperCase(),
    districtId: m.districtId,
    districtIdUpper: m.districtId.toUpperCase(),
    municipalityId: m.id,
    municipalityIdUpper: m.id.toUpperCase(),
    administrativeType: m.type,
    normalizedCandidates: buildCandidates([
      m.name,
      m.nameNp,
      m.shortName,
      m.shortNameNp,
    ]),
  })),
  ...localities.map((l) => ({
    key: `locality:${l.id}`,
    id: l.id,
    entityType: "locality" as const,
    name: l.name,
    nameNp: l.nameNp,
    provinceId: l.provinceId,
    provinceIdUpper: l.provinceId.toUpperCase(),
    districtId: l.districtId,
    districtIdUpper: l.districtId.toUpperCase(),
    municipalityId: l.municipalityId,
    municipalityIdUpper: l.municipalityId.toUpperCase(),
    localityType: l.type,
    verificationStatus: l.verificationStatus,
    normalizedCandidates: buildCandidates([l.name, l.nameNp]),
  })),
];

function computeScore(
  primaryQuery: string,
  expandedQueries: readonly string[],
  normalizedCandidates: readonly string[],
): number {
  let best = 0;
  for (const val of normalizedCandidates) {
    if (val === primaryQuery) return 100;
    if (val.startsWith(primaryQuery)) best = Math.max(best, 85);
    else if (val.includes(primaryQuery)) best = Math.max(best, 65);

    for (const query of expandedQueries) {
      if (query === primaryQuery) continue;
      if (val === query) best = Math.max(best, 90);
      else if (val.startsWith(query)) best = Math.max(best, 75);
      else if (val.includes(query)) best = Math.max(best, 55);
    }
  }
  return best;
}

const ENTITY_ORDER: Record<LocationEntityType, number> = {
  province: 0,
  district: 1,
  municipality: 2,
  locality: 3,
};

/**
 * Searches across Nepal's provinces, districts, municipalities, and localities
 * in both English and Nepali (case-insensitive), including common abbreviations
 * and Romanized spelling variants (e.g. "Ktm", "Pkr", "Boudha", "Gaupalika").
 */
export function searchLocations(
  query: string,
  options?: SearchOptions,
): SearchResultItem[] {
  if (typeof query !== "string") return [];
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
  const adminTypeFilter = options?.administrativeType;

  const results: SearchResultItem[] = [];

  for (const entry of INDEXED_ENTRIES) {
    if (!allowedTypes.has(entry.entityType)) continue;

    if (adminTypeFilter) {
      if (
        entry.entityType !== "municipality" ||
        entry.administrativeType !== adminTypeFilter
      ) {
        continue;
      }
    }

    if (provinceFilter && entry.provinceIdUpper !== provinceFilter) continue;
    if (districtFilter && entry.districtIdUpper !== districtFilter) continue;
    if (municipalityFilter && entry.municipalityIdUpper !== municipalityFilter) {
      continue;
    }

    const score = computeScore(q, queries, entry.normalizedCandidates);
    if (score > 0) {
      results.push(
        Object.freeze({
          id: entry.id,
          entityType: entry.entityType,
          name: entry.name,
          nameNp: entry.nameNp,
          provinceId: entry.provinceId,
          districtId: entry.districtId,
          municipalityId: entry.municipalityId,
          administrativeType: entry.administrativeType,
          localityType: entry.localityType,
          verificationStatus: entry.verificationStatus,
          score,
        }),
      );
    }
  }

  results.sort(
    (a, b) =>
      b.score - a.score ||
      ENTITY_ORDER[a.entityType] - ENTITY_ORDER[b.entityType] ||
      a.name.localeCompare(b.name) ||
      a.id.localeCompare(b.id),
  );
  return applyPagination(results, options);
}
