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

function buildWard(muni: Municipality, wardNumber: number): Ward {
  return {
    id: `${muni.id}-W${String(wardNumber).padStart(2, "0")}`,
    wardNumber,
    name: `Ward No. ${wardNumber}`,
    nameNp: `वडा नं. ${toNepaliNumber(wardNumber)}`,
    municipalityId: muni.id,
    districtId: muni.districtId,
    provinceId: muni.provinceId,
  };
}

/**
 * Returns ward records, optionally filtered by `municipalityId`, `districtId`, `provinceId`,
 * or `wardNumber`.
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
    if (filter?.wardNumber !== undefined) {
      if (
        Number.isInteger(filter.wardNumber) &&
        filter.wardNumber >= 1 &&
        filter.wardNumber <= muni.wardCount
      ) {
        wards.push(buildWard(muni, filter.wardNumber));
      }
      continue;
    }

    for (let w = 1; w <= muni.wardCount; w++) {
      wards.push(buildWard(muni, w));
    }
  }

  return applyPagination(wards, filter);
}

/**
 * Looks up a specific ward by municipality ID and ward number.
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
  return buildWard(muni, wardNumber);
}

/**
 * Looks up a ward by its standardized ID (e.g. `"NP-M2706-W01"`).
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
