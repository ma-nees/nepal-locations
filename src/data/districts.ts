import districtsJson from "./districts.json";
import type { District } from "../types/index.js";
import { deepFreeze } from "../utils/normalize.js";

const districts: readonly District[] = deepFreeze(districtsJson as District[]);
export default districts;
