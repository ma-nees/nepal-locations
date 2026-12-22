import { localities } from "../data/localities.js";
import type { Locality, LocalityFilter } from "../types/index.js";
import { applyPagination } from "../utils/normalize.js";

const localityByIdMap = new Map<string, Locality>(
  localities.map((l) => [l.id.toUpperCase(), l]),
);

/**
 * Returns informal localities (toles, chowks, towns, villages, settlements, landmarks),
 * optionally filtered by parent administrative IDs, ward number, type, or verification status.
 */
export function getLocalities(filter?: LocalityFilter): Locality[] {
  let result: readonly Locality[] = localities;

  if (filter?.municipalityId !== undefined) {
    const muniId = filter.municipalityId.trim().toUpperCase();
    result = result.filter((l) => l.municipalityId.toUpperCase() === muniId);
  }

  if (filter?.districtId !== undefined) {
    const distId = filter.districtId.trim().toUpperCase();
    result = result.filter((l) => l.districtId.toUpperCase() === distId);
  }

  if (filter?.provinceId !== undefined) {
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
  if (!id || !id.trim()) return undefined;
  return localityByIdMap.get(id.trim().toUpperCase());
}
