import provincesJson from "./provinces.json";
import type { Province } from "../types/index.js";

export const provinces: readonly Province[] = provincesJson as Province[];
export default provinces;
