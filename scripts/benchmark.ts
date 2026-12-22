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
  matchReverseGeocodeDetailed,
  searchLocations,
  validateAddress,
} from "../src/index.js";

const WARMUP_ITERS = 200;
const SAMPLES = 20;

function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
  );
  return sorted[idx] ?? 0;
}

function bench(label: string, iterations: number, fn: () => void): void {
  for (let i = 0; i < WARMUP_ITERS; i++) fn();

  const sampleMs: number[] = [];
  for (let s = 0; s < SAMPLES; s++) {
    const start = performance.now();
    for (let i = 0; i < iterations; i++) fn();
    sampleMs.push(performance.now() - start);
  }

  const minMs = Math.min(...sampleMs);
  const maxMs = Math.max(...sampleMs);
  const medMs = percentile(sampleMs, 50);
  const p95Ms = percentile(sampleMs, 95);
  const opsPerSec = Math.round((iterations / medMs) * 1000);

  console.log(
    `${label.padEnd(34)} ${iterations.toLocaleString().padStart(7)} ops | med ${medMs.toFixed(2).padStart(6)}ms | p95 ${p95Ms.toFixed(2).padStart(6)}ms (min ${minMs.toFixed(2)}, max ${maxMs.toFixed(2)}) | ${opsPerSec.toLocaleString().padStart(10)} ops/s`,
  );
}

const memBefore = process.memoryUsage().heapUsed;
console.log(
  `nepal-locations benchmark | Node ${process.version} | warmup=${WARMUP_ITERS} | samples=${SAMPLES}`,
);
console.log(
  "Dataset: 7 provinces, 77 districts, 753 municipalities, 6,743 wards, 87 localities\n",
);

bench("getProvinces()", 50_000, () => getProvinces());
bench("getProvinceById('NP-P3')", 50_000, () => getProvinceById("NP-P3"));
bench("getDistrictById('NP-D27')", 50_000, () => getDistrictById("NP-D27"));
bench("getDistricts({ provinceId })", 20_000, () =>
  getDistricts({ provinceId: "NP-P3" }),
);
bench("getMunicipalityById('NP-M2701')", 50_000, () =>
  getMunicipalityById("NP-M2701"),
);
bench("getMunicipalities({ districtId })", 20_000, () =>
  getMunicipalities({ districtId: "NP-D27" }),
);
bench("getWards({ municipalityId })", 20_000, () =>
  getWards({ municipalityId: "NP-M2701" }),
);
bench("getLocalities({ municipalityId })", 20_000, () =>
  getLocalities({ municipalityId: "NP-M2701" }),
);
bench("searchLocations('Bhairahawa')", 5_000, () =>
  searchLocations("Bhairahawa"),
);
bench("searchLocations('पोखरा')", 5_000, () => searchLocations("पोखरा"));
bench("validateAddress(valid)", 10_000, () =>
  validateAddress({
    provinceId: "NP-P3",
    districtName: "Kathmandu",
    municipalityName: "Kathmandu Metropolitan City",
    wardNumber: 2,
    locality: "Lazimpat",
  }),
);
bench("matchReverseGeocodeDetailed()", 5_000, () =>
  matchReverseGeocodeDetailed({
    state: "Bagmati Province",
    district: "Kathmandu District",
    city: "Kathmandu",
    suburb: "Lazimpat",
    road: "Lazimpat Road",
  }),
);

const memDeltaMb = (
  (process.memoryUsage().heapUsed - memBefore) /
  (1024 * 1024)
).toFixed(2);
console.log(`\nHeap delta: ${memDeltaMb} MB`);
