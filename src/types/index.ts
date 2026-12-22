/**
 * Geographic coordinates (WGS84).
 */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Country-level record for Nepal.
 */
export interface Country {
  id: "NP";
  code: "NP";
  iso3: "NPL";
  numericCode: "524";
  name: string;
  nameNp: string;
  capital: string;
  capitalNp: string;
  callingCode: "+977";
  currencyCode: "NPR";
  totalProvinces: number;
  totalDistricts: number;
  totalMunicipalities: number;
  totalWards: number;
}

/**
 * Province-level administrative division (7 total in Nepal).
 */
export interface Province {
  id: string;
  provinceNumber: number;
  name: string;
  nameNp: string;
  headquarters: string;
  headquartersNp: string;
  countryId: "NP";
  areaSqKm?: number;
  coordinates?: Coordinates;
}

/**
 * Official ecological belt classification of Nepal's 77 districts (NSO / CBS Census).
 */
export type EcologicalBelt = "Mountain" | "Hill" | "Terai";

/**
 * Nepali ecological belt classification.
 */
export type EcologicalBeltNepali = "हिमाल" | "पहाड" | "तराई";

/**
 * District-level administrative division (77 total in Nepal).
 */
export interface District {
  id: string;
  name: string;
  nameNp: string;
  headquarters: string;
  headquartersNp: string;
  provinceId: string;
  ecologicalBelt: EcologicalBelt;
  ecologicalBeltNp: EcologicalBeltNepali;
  postalCode?: string;
  coordinates?: Coordinates;
}

/**
 * Official local-level government classification in Nepal.
 */
export type LocalGovernmentType =
  | "Metropolitan City"
  | "Sub-Metropolitan City"
  | "Municipality"
  | "Rural Municipality";

/**
 * Nepali classification of local-level governments.
 */
export type LocalGovernmentTypeNepali =
  | "महानगरपालिका"
  | "उपमहानगरपालिका"
  | "नगरपालिका"
  | "गाउँपालिका";

/**
 * Local-level government unit (753 total in Nepal).
 */
export interface Municipality {
  id: string;
  name: string;
  nameNp: string;
  shortName: string;
  shortNameNp: string;
  type: LocalGovernmentType;
  typeNp: LocalGovernmentTypeNepali;
  districtId: string;
  provinceId: string;
  wardCount: number;
  postalCode?: string;
  coordinates?: Coordinates;
}

/**
 * Ward-level administrative division within a Municipality / Rural Municipality.
 */
export interface Ward {
  id: string;
  wardNumber: number;
  name: string;
  nameNp: string;
  municipalityId: string;
  districtId: string;
  provinceId: string;
}

/**
 * Informal or settlement-level locality category.
 * Kept strictly separate from official administrative divisions.
 */
export type LocalityType =
  | "village"
  | "tole"
  | "settlement"
  | "chowk"
  | "town"
  | "landmark";

/**
 * Verification status for locality and supplemental records.
 */
export type VerificationStatus = "verified" | "unverified";

/**
 * Evidence confidence level for locality provenance.
 */
export type ProvenanceConfidence = "high" | "medium" | "low";

/**
 * Informal locality, tole, settlement, chowk, town, or landmark.
 */
export interface Locality {
  id: string;
  name: string;
  nameNp?: string;
  type: LocalityType;
  municipalityId: string;
  districtId: string;
  provinceId: string;
  wardNumber?: number;
  postalCode?: string;
  coordinates?: Coordinates;
  verificationStatus: VerificationStatus;
  source?: string;
  sourceUrl?: string;
  verificationDate?: string;
  verificationMethod?: string;
  confidence?: ProvenanceConfidence;
}

/**
 * Dataset provenance and verification metadata.
 */
export interface DatasetMetadata {
  version: string;
  lastVerified: string;
  sources: Array<{
    name: string;
    url?: string;
    description: string;
  }>;
  counts: {
    provinces: number;
    districts: number;
    municipalities: number;
    metropolitanCities: number;
    subMetropolitanCities: number;
    urbanMunicipalities: number;
    ruralMunicipalities: number;
    wards: number;
  };
  notes: string[];
}

/**
 * Pagination options for large queries.
 */
export interface PaginationOptions {
  limit?: number;
  offset?: number;
}

/**
 * Paginated response wrapper.
 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/**
 * Filter options for `getDistricts`.
 */
export interface DistrictFilter extends PaginationOptions {
  provinceId?: string;
  provinceName?: string;
  ecologicalBelt?: EcologicalBelt;
}

/**
 * Filter options for `getMunicipalities`.
 */
export interface MunicipalityFilter extends PaginationOptions {
  districtId?: string;
  districtName?: string;
  provinceId?: string;
  type?: LocalGovernmentType;
}

/**
 * Filter options for `getWards`.
 */
export interface WardFilter extends PaginationOptions {
  municipalityId?: string;
  districtId?: string;
  provinceId?: string;
  wardNumber?: number;
}

/**
 * Filter options for `getLocalities`.
 */
export interface LocalityFilter extends PaginationOptions {
  municipalityId?: string;
  districtId?: string;
  provinceId?: string;
  wardNumber?: number;
  type?: LocalityType;
  verifiedOnly?: boolean;
}

/**
 * Administrative or locality entity kind for unified search.
 */
export type LocationEntityType =
  | "province"
  | "district"
  | "municipality"
  | "locality";

/**
 * Unified search options.
 */
export interface SearchOptions extends PaginationOptions {
  types?: LocationEntityType[];
  administrativeType?: LocalGovernmentType;
  provinceId?: string;
  districtId?: string;
  municipalityId?: string;
  includeLocalities?: boolean;
}

/**
 * Unified search result item.
 */
export interface SearchResultItem {
  id: string;
  entityType: LocationEntityType;
  name: string;
  nameNp?: string;
  provinceId: string;
  districtId?: string;
  municipalityId?: string;
  administrativeType?: LocalGovernmentType;
  localityType?: LocalityType;
  verificationStatus?: VerificationStatus;
  score: number;
}

/**
 * Strongly typed Nepal address model.
 */
export interface NepalAddress {
  country: Country;
  province: Province;
  district: District;
  municipality: Municipality;
  wardNumber: number;
  ward?: Ward;
  locality?: string;
  localityRecord?: Locality;
  street?: string;
  postalCode?: string;
  coordinates?: Coordinates;
}

/**
 * Input for building or validating a NepalAddress.
 */
export interface NepalAddressInput {
  provinceId?: string;
  provinceName?: string;
  districtId?: string;
  districtName?: string;
  municipalityId?: string;
  municipalityName?: string;
  wardNumber: number;
  locality?: string;
  street?: string;
  postalCode?: string;
  coordinates?: Coordinates;
}

export interface AddressValidationIssue {
  field: string;
  code: string;
  message: string;
}

export interface AddressValidationResult {
  valid: boolean;
  address?: NepalAddress;
  errors: AddressValidationIssue[];
}

/**
 * Nominatim reverse-geocode address payload.
 */
export interface NominatimAddress {
  state?: string;
  province?: string;
  region?: string;
  city?: string;
  town?: string;
  municipality?: string;
  village?: string;
  city_district?: string;
  county?: string;
  state_district?: string;
  district?: string;
  neighbourhood?: string;
  suburb?: string;
  quarter?: string;
  hamlet?: string;
  locality?: string;
  house_number?: string;
  road?: string;
}

/**
 * Matched reverse-geocode result against Nepal's hierarchy.
 */
export interface ReverseGeocodeResult {
  province: string;
  district: string;
  municipality: string;
  tole: string;
  street: string;
  provinceId?: string;
  districtId?: string;
  municipalityId?: string;
  ambiguous?: boolean;
  matchedBy?: "exact" | "alias" | "fuzzy";
}

export interface ReverseGeocodeCandidate {
  entityType: "province" | "district" | "municipality" | "locality";
  id: string;
  name: string;
  nameNp?: string;
}

export interface ReverseGeocodeLevelMatch {
  matched: boolean;
  ambiguous: boolean;
  method: "exact" | "alias" | "fuzzy" | "none";
  /** Heuristic per-level quality score in [0, 1]. */
  confidence: number;
}

/**
 * Detailed reverse-geocode matching result with provenance, ambiguity candidates,
 * independent per-level match details, and heuristic match-quality score.
 */
export interface DetailedReverseGeocodeResult {
  matched: {
    province?: Province;
    district?: District;
    municipality?: Municipality;
    locality?: Locality;
    tole?: string;
    street?: string;
  };
  unmatched: {
    state?: string;
    district?: string;
    city?: string;
    tole?: string;
  };
  ambiguous: {
    province: boolean;
    district: boolean;
    municipality: boolean;
    locality: boolean;
  };
  levels: {
    province: ReverseGeocodeLevelMatch;
    district: ReverseGeocodeLevelMatch;
    municipality: ReverseGeocodeLevelMatch;
    locality: ReverseGeocodeLevelMatch;
  };
  candidates: ReverseGeocodeCandidate[];
  matchMethod: "exact" | "alias" | "fuzzy" | "none";
  /** Heuristic aggregate match-quality score in [0, 1] (1.0 exact, 0.85 alias, 0.6 fuzzy, 0.3 ambiguous, 0 unmatched). */
  confidence: number;
  missingFields: Array<"state" | "district" | "city" | "tole" | "street">;
  legacy: ReverseGeocodeResult;
}

export interface CoordinateValidationOptions {
  /** Check whether coordinates fall inside Nepal's approximate bounding envelope. */
  checkNepalBounds?: boolean;
  /** Fail validation if coordinates fall outside Nepal's approximate bounding envelope. */
  requireNepalBounds?: boolean;
  /** Optional custom bounding box override. */
  bounds?: {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  };
}

export interface CoordinateValidationResult {
  globallyValid: boolean;
  withinNepalBounds: boolean;
  valid: boolean;
  message?: string;
}

/**
 * Warning classification category for dataset validation.
 */
export type ValidationCategory =
  | "expected"
  | "requires_verification"
  | "data_quality_issue"
  | "invalid_record";

/**
 * Data validation issue reported by `validateDatasets`.
 */
export interface ValidationIssue {
  severity: "error" | "warning" | "info";
  category?: ValidationCategory;
  code: string;
  entityType: "country" | "province" | "district" | "municipality" | "ward" | "locality" | "metadata";
  entityId?: string;
  message: string;
}

/**
 * Result of running dataset integrity validation.
 */
export interface ValidationReport {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  infos: ValidationIssue[];
  summary: {
    provinces: number;
    districts: number;
    municipalities: number;
    wards: number;
    localities: number;
  };
}
