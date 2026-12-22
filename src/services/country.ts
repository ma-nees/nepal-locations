import { country } from "../data/country.js";
import { metadata } from "../data/metadata.js";
import type { Country, DatasetMetadata } from "../types/index.js";

/**
 * Returns country-level metadata for Nepal.
 */
export function getCountry(): Country {
  return country;
}

/**
 * Returns dataset provenance, verification date, and official counts.
 */
export function getDatasetMetadata(): DatasetMetadata {
  return metadata;
}
