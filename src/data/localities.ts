import localitiesJson from "./localities.json";
import type { Locality } from "../types/index.js";

export const localities: readonly Locality[] = localitiesJson as Locality[];
export default localities;
