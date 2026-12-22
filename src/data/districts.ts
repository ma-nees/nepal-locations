import districtsJson from "./districts.json";
import type { District } from "../types/index.js";

export const districts: readonly District[] = districtsJson as District[];
export default districts;
