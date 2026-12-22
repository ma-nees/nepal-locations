import type { PaginatedResult, PaginationOptions } from "../types/index.js";

/**
 * Deeply freezes an object or array in-place to guarantee immutable data access.
 */
export function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

/**
 * Normalizes a string for case-insensitive bilingual comparison.
 * Applies Unicode NFC normalization, preserves Devanagari, and collapses whitespace.
 */
export function normalizeText(value?: string): string {
  if (typeof value !== "string") return "";
  return value.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Normalizes alphanumeric keys (e.g. "Eastern Rukum" -> "easternrukum").
 */
export function normalizeKey(value?: string): string {
  if (typeof value !== "string") return "";
  return value.normalize("NFC").toLowerCase().replace(/[^a-z0-9]/g, "");
}

const SEARCH_ALIASES: Record<string, string[]> = {
  ktm: ["kathmandu"],
  pkr: ["pokhara"],
  pokhra: ["pokhara"],
  bkt: ["bhaktapur"],
  llt: ["lalitpur"],
  brt: ["biratnagar"],
  btl: ["butwal"],
  bwa: ["bhairahawa"],
  jkp: ["janakpurdham", "janakpur"],
  npj: ["nepalgunj"],
  kavre: ["kavrepalanchok"],
  boudha: ["bouddha"],
  bouddha: ["boudha"],
  gaupalika: ["rural municipality"],
  gaunpalika: ["rural municipality"],
  nagarpalika: ["municipality"],
  upamahanagarpalika: ["sub-metropolitan city"],
  mahanagarpalika: ["metropolitan city"],
  easternrukum: ["eastern rukum"],
  westernrukum: ["western rukum"],
  pachthar: ["panchthar"],
  ramechap: ["ramechhap"],
  parwat: ["parbat"],
  acham: ["achham"],
};

/**
 * Expands a normalized search query with common Nepali abbreviations and Romanized spelling variants.
 */
export function expandSearchQueries(normalizedQuery: string): string[] {
  if (!normalizedQuery) return [];
  const variants = new Set<string>([normalizedQuery]);

  const direct = SEARCH_ALIASES[normalizedQuery];
  if (direct) {
    for (const v of direct) variants.add(v);
  }

  // Replace word-level aliases (e.g. "kathmandu mahanagarpalika" -> "kathmandu metropolitan city")
  const tokens = normalizedQuery.split(" ");
  if (tokens.length > 1) {
    const replaced = tokens.map((t) => SEARCH_ALIASES[t]?.[0] ?? t).join(" ");
    if (replaced !== normalizedQuery) variants.add(replaced);
  }

  return [...variants];
}

/**
 * Strips common English and Nepali administrative suffixes for fuzzy matching.
 */
export function normalizeGeoText(value?: string): string {
  return (value ?? "")
    .toLowerCase()
    .replace(
      /\b(province|sub-metropolitan city|metropolitan city|rural municipality|municipality|district)\b/g,
      "",
    )
    .replace(
      /(उपमहानगरपालिका|महानगरपालिका|गाउँपालिका|नगरपालिका|प्रदेश|जिल्ला)/gu,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
}

function safeOffset(value?: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
}

function safeLimit(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : fallback;
}

/**
 * Applies optional `offset` and `limit` slicing to an array.
 */
export function applyPagination<T>(
  items: readonly T[],
  options?: PaginationOptions,
): T[] {
  const offset = safeOffset(options?.offset);
  if (options?.limit === undefined) {
    return offset === 0 ? [...items] : items.slice(offset);
  }
  const limit = safeLimit(options.limit, items.length);
  return items.slice(offset, offset + limit);
}

/**
 * Wraps an array with pagination metadata.
 */
export function paginate<T>(
  items: readonly T[],
  options?: PaginationOptions,
): PaginatedResult<T> {
  const offset = safeOffset(options?.offset);
  const limit = safeLimit(options?.limit, items.length);
  const sliced = items.slice(offset, offset + limit);
  return {
    items: sliced,
    total: items.length,
    limit,
    offset,
    hasMore: offset + sliced.length < items.length,
  };
}
