import provincesJson from "./provinces.json";
import type { Province } from "../types/index.js";
import { deepFreeze } from "../utils/normalize.js";

const provinces: readonly Province[] = deepFreeze(provincesJson as Province[]);
export default provinces;
