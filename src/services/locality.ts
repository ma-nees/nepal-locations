import localities from "../data/localities.js";
import type { Locality, LocalityFilter } from "../types/index.js";
import { applyPagination } from "../utils/normalize.js";

const localityByIdMap = new Map<string, Locality>();
const localitiesByMunicipalityId = new Map<string, Locality[]>();

for (const l of localities) {
  localityByIdMap.set(l.id.toUpperCase(), l);
  const muniKey = l.municipalityId.toUpperCase();
  const list = localitiesByMunicipalityId.get(muniKey);
  if (list) list.push(l);
  else localitiesByMunicipalityId.set(muniKey, [l]);
}

/**
 * Returns informal localities (toles, chowks, towns, villages, settlements, landmarks),
 * optionally filtered by parent administrative IDs, ward number, type, or verification status.
 */
export function getLocalities(filter?: LocalityFilter): Locality[] {
  let result: readonly Locality[] = localities;

  if (filter?.municipalityId !== undefined) {
    if (typeof filter.municipalityId !== "string") return [];
    result =
      localitiesByMunicipalityId.get(
        filter.municipalityId.trim().toUpperCase(),
      ) ?? [];
  }

  if (filter?.districtId !== undefined) {
    if (typeof filter.districtId !== "string") return [];
    const distId = filter.districtId.trim().toUpperCase();
    result = result.filter((l) => l.districtId.toUpperCase() === distId);
  }

  if (filter?.provinceId !== undefined) {
    if (typeof filter.provinceId !== "string") return [];
    const provId = filter.provinceId.trim().toUpperCase();
    result = result.filter((l) => l.provinceId.toUpperCase() === provId);
  }

  if (filter?.wardNumber !== undefined) {
    result = result.filter((l) => l.wardNumber === filter.wardNumber);
  }

  if (filter?.type !== undefined) {
    result = result.filter((l) => l.type === filter.type);
  }

  if (filter?.verifiedOnly) {
    result = result.filter((l) => l.verificationStatus === "verified");
  }

  return applyPagination(result, filter);
}

/**
 * Looks up a locality by its standardized ID (e.g. `"NP-LOC-0001"`).
 */
export function getLocalityById(id: string): Locality | undefined {
  if (typeof id !== "string" || !id.trim()) return undefined;
  return localityByIdMap.get(id.trim().toUpperCase());
}
