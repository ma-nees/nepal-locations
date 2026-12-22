import infoNepal from "info-nepal";

const PROVINCE_NAMES: Record<string, string> = {
  "1": "Koshi Province",
  "2": "Madhesh Province",
  "3": "Bagmati Province",
  "4": "Gandaki Province",
  "5": "Lumbini Province",
  "6": "Karnali Province",
  "7": "Sudurpashchim Province",
};

const PROVINCE_ORDER = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
];

// Normalize district keys so "Eastern Rukum" / "EasternRukum" both resolve cleanly.
const LOCAL_BODIES_BY_NORMALIZED_DISTRICT: Record<string, string[]> = Object.fromEntries(
  Object.entries(infoNepal.localBodies).map(([district, bodies]) => [
    district.toLowerCase().replace(/[^a-z0-9]/g, ""),
    bodies,
  ]),
);

const DISTRICTS_BY_PROVINCE: Record<string, string[]> = Object.fromEntries(
  Object.entries(infoNepal.districtsOfProvince).map(([id, districts]) => [
    PROVINCE_NAMES[id] ?? `Province ${id}`,
    districts,
  ]),
);

// Popular Tole / Area suggestions keyed by lowercase municipality name.
// Tole / Area also supports custom user input in the UI.
const POPULAR_TOLES: Record<string, string[]> = {
  "kathmandu metropolitan city": [
    "Lazimpat",
    "Thamel",
    "Baneshwor",
    "Baluwatar",
    "Maharajgunj",
    "Kalanki",
    "Koteshwor",
    "Chabahil",
    "Bouddha",
    "Boudha",
    "Naxal",
    "Durbarmarg",
    "Putalisadak",
    "New Road",
    "Swayambhu",
    "Tripureshwor",
    "Kalimati",
    "Jorpati",
  ],
  "lalitpur metropolitan city": [
    "Jhamsikhel",
    "Sanepa",
    "Patan Durbar Square",
    "Jawalakhel",
    "Kupondole",
    "Satdobato",
    "Pulchowk",
    "Lagankhel",
    "Ekantakuna",
    "Imadol",
    "Nakhipot",
    "Bhaisepati",
  ],
  "bhaktapur municipality": [
    "Suryabinayak",
    "Kamalbinayak",
    "Dattatreya",
    "Taumadhi",
    "Byasi",
    "Sallaghari",
    "Liwali",
  ],
  "madhyapur thimi municipality": ["Thimi", "Bode", "Gatthaghar", "Lokanthali", "Kaushaltar"],
  "budhanilkantha municipality": ["Hattigauda", "Chapali", "Kapan", "Golfutar", "Pasikot"],
  "tokha municipality": ["Gongabu", "Samakhusi", "Dhapasi", "Basundhara", "Grande"],
  "pokhara metropolitan city": [
    "Lakeside",
    "Mahendrapul",
    "Chipledhunga",
    "Prithvi Chowk",
    "New Road",
    "Bagar",
    "Srijana Chowk",
    "Birauta",
  ],
  "biratnagar metropolitan city": ["Traffic Chowk", "Bargachhi", "Tintolia", "Kanya Marg", "Rani"],
  "bharatpur metropolitan city": ["Narayangadh", "Chaubiskoti", "Hakim Chowk", "Pulchowk"],
  "birgunj metropolitan city": ["Ghantaghar", "Adarshnagar", "Maisthan", "Murli"],
  "janakpurdham sub-metropolitan city": ["Janaki Mandir", "Ramananda Chowk", "Bhanu Chowk"],
  "butwal sub-metropolitan city": ["Traffic Chowk", "Golpark", "Milanchowk", "Kalikanagar"],
  "dharan sub-metropolitan city": ["Bhanuchowk", "Putali Line", "Chhata Chowk", "Vijayapur"],
  "itahari sub-metropolitan city": ["Itahari Chowk", "Tarahara", "Jhumka"],
};

export function getProvinces(): string[] {
  return PROVINCE_ORDER;
}

export function getDistrictsByProvince(province: string): string[] {
  const target = province.trim().toLowerCase();
  const entry = Object.entries(DISTRICTS_BY_PROVINCE).find(
    ([name]) => name.toLowerCase() === target,
  );
  return entry ? entry[1] : [];
}

export function getMunicipalitiesByDistrict(district: string): string[] {
  const normalized = district.toLowerCase().replace(/[^a-z0-9]/g, "");
  return LOCAL_BODIES_BY_NORMALIZED_DISTRICT[normalized] ?? [];
}

export function getTolesByLocation(
  _province: string,
  _district: string,
  municipality: string,
): string[] {
  const key = municipality.trim().toLowerCase();
  return POPULAR_TOLES[key] ?? [];
}

export type ReverseGeocodeResult = {
  province: string;
  district: string;
  municipality: string;
  tole: string;
  street: string;
};

function normalizeGeoText(value?: string): string {
  return (value ?? "")
    .toLowerCase()
    .replace(
      /\b(province|metropolitan city|sub-metropolitan city|rural municipality|municipality|district)\b/g,
      "",
    )
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type NominatimAddress = {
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
};

export function matchReverseGeocodeToNepal(address: NominatimAddress): ReverseGeocodeResult {
  const stateRaw = address.state ?? address.province ?? address.region ?? "";
  const cityRaw =
    address.city ??
    address.town ??
    address.municipality ??
    address.village ??
    address.city_district ??
    "";
  const districtRaw = address.county ?? address.state_district ?? address.district ?? "";
  const toleRaw =
    address.neighbourhood ??
    address.suburb ??
    address.quarter ??
    address.hamlet ??
    address.locality ??
    "";
  const streetParts = [address.house_number, address.road].filter(Boolean);

  const normState = normalizeGeoText(stateRaw);
  const normDistrict = normalizeGeoText(districtRaw);
  const normCity = normalizeGeoText(cityRaw);

  // 1. Match Province
  let matchedProvince = PROVINCE_ORDER.find((prov) => {
    const np = normalizeGeoText(prov);
    return normState && (normState.includes(np) || np.includes(normState));
  });

  // 2. Match District (prefer within matchedProvince, otherwise search all provinces)
  let matchedDistrict: string | undefined;
  const searchProvinces = matchedProvince ? [matchedProvince] : PROVINCE_ORDER;

  if (normDistrict) {
    for (const prov of searchProvinces) {
      const found = getDistrictsByProvince(prov).find((d) => {
        const nd = normalizeGeoText(d);
        return normDistrict.includes(nd) || nd.includes(normDistrict);
      });
      if (found) {
        matchedProvince = prov;
        matchedDistrict = found;
        break;
      }
    }
  }

  // 3. Match Municipality / Rural Municipality
  let matchedMunicipality: string | undefined;
  if (normCity) {
    const candidateDistricts = matchedDistrict
      ? [matchedDistrict]
      : matchedProvince
        ? getDistrictsByProvince(matchedProvince)
        : Object.values(DISTRICTS_BY_PROVINCE).flat();

    for (const dist of candidateDistricts) {
      const found = getMunicipalitiesByDistrict(dist).find((m) => {
        const nm = normalizeGeoText(m);
        return normCity.includes(nm) || nm.includes(normCity);
      });
      if (found) {
        matchedDistrict = dist;
        if (!matchedProvince) {
          matchedProvince = PROVINCE_ORDER.find((p) =>
            getDistrictsByProvince(p).includes(dist),
          );
        }
        matchedMunicipality = found;
        break;
      }
    }
  }

  const province = matchedProvince ?? stateRaw;
  const district =
    matchedDistrict ??
    (districtRaw ? districtRaw.replace(/\s*District$/i, "").trim() : "");
  const municipality = matchedMunicipality ?? cityRaw;

  const toles = getTolesByLocation(province, district, municipality);
  const matchedTole =
    toles.find((t) => {
      const nt = normalizeGeoText(t);
      const nTole = normalizeGeoText(toleRaw);
      return nTole && (nTole.includes(nt) || nt.includes(nTole));
    }) ?? toleRaw;

  return {
    province,
    district,
    municipality,
    tole: matchedTole,
    street: streetParts.join(" "),
  };
}
