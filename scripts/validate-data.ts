import { validateDatasets } from "../src/utils/validate.js";

const isJson = process.argv.includes("--json");
const report = validateDatasets();

if (isJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("Dataset Validation Summary:", report.summary);
  console.log(
    `Errors: ${report.errors.length}, Warnings: ${report.warnings.length}, Info: ${report.infos.length}`,
  );

  if (report.warnings.length > 0) {
    const byCode = new Map<string, number>();
    for (const w of report.warnings) {
      byCode.set(w.code, (byCode.get(w.code) ?? 0) + 1);
    }
    console.log("\nWarning Breakdown:");
    for (const [code, count] of byCode.entries()) {
      console.log(`- ${code}: ${count}`);
    }
  }

  if (report.errors.length > 0) {
    console.error("\nValidation Errors:");
    for (const err of report.errors) {
      console.error(
        `- [${err.code}] (${err.entityType}${err.entityId ? `:${err.entityId}` : ""}) ${err.message}`,
      );
    }
  } else {
    console.log("\nAll administrative datasets passed strict error validation.");
  }
}

if (report.errors.length > 0) {
  process.exit(1);
}
