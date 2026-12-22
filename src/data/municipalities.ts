import municipalitiesJson from "./municipalities.json";
import type { Municipality } from "../types/index.js";
import { deepFreeze } from "../utils/normalize.js";

const municipalities: readonly Municipality[] = deepFreeze(
  municipalitiesJson as Municipality[],
);
export default municipalities;
