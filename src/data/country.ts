import countryJson from "./country.json";
import type { Country } from "../types/index.js";
import { deepFreeze } from "../utils/normalize.js";

const country: Country = deepFreeze(countryJson as Country);
export default country;
