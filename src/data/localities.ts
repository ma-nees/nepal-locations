import localitiesJson from "./localities.json";
import type { Locality } from "../types/index.js";
import { deepFreeze } from "../utils/normalize.js";

const localities: readonly Locality[] = deepFreeze(localitiesJson as Locality[]);
export default localities;
