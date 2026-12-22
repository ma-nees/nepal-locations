import municipalities from "../data/municipalities.js";
import type { Municipality, Ward, WardFilter } from "../types/index.js";
import { applyPagination } from "../utils/normalize.js";
import { getMunicipalityById } from "./municipality.js";

const NEPALI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function toNepaliNumber(num: number): string {
  return String(num)
    .split("")
    .map((ch) => NEPALI_DIGITS[Number(ch)] ?? ch)
    .join("");
}

const wardCacheByMunicipality = new Map<string, readonly Ward[]>();

function getOrBuildMunicipalityWards(muni: Municipality): readonly Ward[] {
  const cached = wardCacheByMunicipality.get(muni.id);
  if (cached) return cached;

  const built: Ward[] = [];
  for (let w = 1; w <= muni.wardCount; w++) {
    built.push(
      Object.freeze({
        id: `${muni.id}-W${String(w).padStart(2, "0")}`,
        wardNumber: w,
        name: `Ward No. ${w}`,
        nameNp: `वडा नं. ${toNepaliNumber(w)}`,
        municipalityId: muni.id,
        districtId: muni.districtId,
        provinceId: muni.provinceId,
      }),
    );
  }
  const frozen = Object.freeze(built);
  wardCacheByMunicipality.set(muni.id, frozen);
  return frozen;
}

/**
 * Returns frozen ward records, optionally filtered by `municipalityId`, `districtId`,
 * `provinceId`, or `wardNumber`.
 */
export function getWards(filter?: WardFilter): Ward[] {
  let targetMunicipalities: readonly Municipality[] = municipalities;

  if (filter?.municipalityId !== undefined) {
    const muni = getMunicipalityById(filter.municipalityId);
    if (!muni) return [];
    targetMunicipalities = [muni];
  } else {
    if (filter?.districtId !== undefined) {
      const distId = filter.districtId.trim().toUpperCase();
      targetMunicipalities = targetMunicipalities.filter(
        (m) => m.districtId.toUpperCase() === distId,
      );
    }
    if (filter?.provinceId !== undefined) {
      const provId = filter.provinceId.trim().toUpperCase();
      targetMunicipalities = targetMunicipalities.filter(
        (m) => m.provinceId.toUpperCase() === provId,
      );
    }
  }

  const wards: Ward[] = [];
  for (const muni of targetMunicipalities) {
    const muniWards = getOrBuildMunicipalityWards(muni);
    if (filter?.wardNumber !== undefined) {
      if (
        Number.isInteger(filter.wardNumber) &&
        filter.wardNumber >= 1 &&
        filter.wardNumber <= muni.wardCount
      ) {
        const w = muniWards[filter.wardNumber - 1];
        if (w) wards.push(w);
      }
      continue;
    }

    wards.push(...muniWards);
  }

  return applyPagination(wards, filter);
}

/**
 * Looks up a specific frozen ward by municipality ID and ward number.
 */
export function getWard(
  municipalityId: string,
  wardNumber: number,
): Ward | undefined {
  if (
    typeof municipalityId !== "string" ||
    !municipalityId.trim() ||
    !Number.isInteger(wardNumber) ||
    wardNumber < 1
  ) {
    return undefined;
  }
  const muni = getMunicipalityById(municipalityId);
  if (!muni || wardNumber > muni.wardCount) return undefined;
  return getOrBuildMunicipalityWards(muni)[wardNumber - 1];
}

/**
 * Looks up a frozen ward by its standardized ID (e.g. `"NP-M2706-W01"`).
 */
export function getWardById(id: string): Ward | undefined {
  if (typeof id !== "string" || !id.trim()) return undefined;
  const match = /^(.+)-W(\d{2})$/i.exec(id.trim());
  if (!match) return undefined;
  const muniId = match[1];
  const wardNum = Number(match[2]);
  if (!muniId) return undefined;
  return getWard(muniId, wardNum);
}
