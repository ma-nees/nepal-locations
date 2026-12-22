import municipalitiesJson from "./municipalities.json";
import type { Municipality } from "../types/index.js";

export const municipalities: readonly Municipality[] =
  municipalitiesJson as Municipality[];
export default municipalities;
