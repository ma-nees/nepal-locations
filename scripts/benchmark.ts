import { performance } from "node:perf_hooks";
import {
  getDistrictById,
  getDistricts,
  getLocalities,
  getMunicipalities,
  getMunicipalityById,
  getProvinceById,
  getProvinces,
  getWards,
  matchReverseGeocodeToNepal,
  searchLocations,
  validateAddress,
} from "../src/index.js";

function bench(label: string, iterations: number, fn: () => void): void {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    fn();
  }
  const elapsedMs = performance.now() - start;
  const opsPerSec = Math.round((iterations / elapsedMs) * 1000);
  console.log(
    `${label.padEnd(36)} ${iterations.toLocaleString().padStart(8)} ops | ${elapsedMs.toFixed(2).padStart(8)} ms | ${opsPerSec.toLocaleString().padStart(10)} ops/s`,
  );
}

console.log("nepal-locations benchmark (Node.js " + process.version + ")\n");
bench("getProvinces()", 50_000, () => getProvinces());
bench("getProvinceById('NP-P3')", 50_000, () => getProvinceById("NP-P3"));
bench("getDistrictById('NP-D27')", 50_000, () => getDistrictById("NP-D27"));
bench("getDistricts({ provinceId })", 10_000, () =>
  getDistricts({ provinceId: "NP-P3" }),
);
bench("getMunicipalityById('NP-M2701')", 50_000, () =>
  getMunicipalityById("NP-M2701"),
);
bench("getMunicipalities({ districtId })", 5_000, () =>
  getMunicipalities({ districtId: "NP-D27" }),
);
bench("getWards({ municipalityId })", 10_000, () =>
  getWards({ municipalityId: "NP-M2701" }),
);
bench("getLocalities({ municipalityId })", 10_000, () =>
  getLocalities({ municipalityId: "NP-M2701" }),
);
bench("searchLocations('Bhairahawa')", 2_000, () =>
  searchLocations("Bhairahawa"),
);
bench("searchLocations('पोखरा')", 2_000, () => searchLocations("पोखरा"));
bench("validateAddress(valid)", 5_000, () =>
  validateAddress({
    provinceId: "NP-P3",
    districtName: "Kathmandu",
    municipalityName: "Kathmandu Metropolitan City",
    wardNumber: 2,
    locality: "Lazimpat",
  }),
);
bench("matchReverseGeocodeToNepal()", 2_000, () =>
  matchReverseGeocodeToNepal({
    state: "Bagmati Province",
    district: "Kathmandu District",
    city: "Kathmandu",
    suburb: "Lazimpat",
    road: "Lazimpat Road",
  }),
);
