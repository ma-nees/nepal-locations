import { validateDatasets } from "../src/utils/validate.js";

const report = validateDatasets();

console.log("Dataset Validation Summary:", report.summary);
console.log(`Errors: ${report.errors.length}, Warnings: ${report.warnings.length}`);

if (report.errors.length > 0) {
  console.error("\nValidation Errors:");
  for (const err of report.errors) {
    console.error(`- [${err.code}] (${err.entityType}${err.entityId ? `:${err.entityId}` : ""}) ${err.message}`);
  }
  process.exit(1);
}

console.log("\nAll administrative datasets passed strict validation.");
