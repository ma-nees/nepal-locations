// Public Types
export type {
  AddressValidationIssue,
  AddressValidationResult,
  Coordinates,
  CoordinateValidationOptions,
  CoordinateValidationResult,
  Country,
  DatasetMetadata,
  DetailedReverseGeocodeResult,
  District,
  DistrictFilter,
  EcologicalBelt,
  EcologicalBeltNepali,
  LocalGovernmentType,
  LocalGovernmentTypeNepali,
  Locality,
  LocalityFilter,
  LocalityType,
  LocationEntityType,
  Municipality,
  MunicipalityFilter,
  NepalAddress,
  NepalAddressInput,
  NominatimAddress,
  PaginatedResult,
  PaginationOptions,
  ProvenanceConfidence,
  Province,
  ReverseGeocodeCandidate,
  ReverseGeocodeLevelMatch,
  ReverseGeocodeResult,
  SearchOptions,
  SearchResultItem,
  ValidationCategory,
  ValidationIssue,
  ValidationReport,
  VerificationStatus,
  Ward,
  WardFilter,
} from "./types/index.js";

// Core Services
export { getCountry, getDatasetMetadata } from "./services/country.js";
export {
  getProvinceById,
  getProvinceByName,
  getProvinces,
} from "./services/province.js";
export {
  getDistrictById,
  getDistrictByName,
  getDistricts,
} from "./services/district.js";
export {
  getMunicipalities,
  getMunicipalitiesByName,
  getMunicipalityById,
  getMunicipalityByName,
} from "./services/municipality.js";
export { getWard, getWardById, getWards } from "./services/ward.js";
export { getLocalities, getLocalityById } from "./services/locality.js";
export { searchLocations } from "./services/search.js";

// Address Model & Reverse Geocoding
export {
  createNepalAddress,
  formatNepalAddress,
  matchReverseGeocodeDetailed,
  matchReverseGeocodeToNepal,
  NEPAL_APPROXIMATE_BOUNDS,
  validateAddress,
  validateCoordinates,
} from "./address-model.js";

// Utilities
export { paginate } from "./utils/normalize.js";
export { validateDatasets } from "./utils/validate.js";
