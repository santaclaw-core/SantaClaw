import * as fs from "fs";
import * as path from "path";

const DIST = path.resolve(__dirname, "../dist");

const REQUIRED_FILES = [
  "index.js",
  "index.mjs",
  "index.d.ts",
  "index.d.mts",
];

function validate(): void {
  let errors = 0;

  for (const file of REQUIRED_FILES) {
    const filePath = path.join(DIST, file);
    if (!fs.existsSync(filePath)) {
      console.error(`MISSING: dist/${file}`);
      errors++;
      continue;
    }
    const stat = fs.statSync(filePath);
    if (stat.size === 0) {
      console.error(`EMPTY: dist/${file}`);
      errors++;
      continue;
    }
    console.log(`  OK: dist/${file} (${(stat.size / 1024).toFixed(1)}KB)`);
  }

  // Verify CJS export
  const cjsContent = fs.readFileSync(path.join(DIST, "index.js"), "utf-8");
  if (!cjsContent.includes("exports.SantaClaw")) {
    console.error("CJS build missing SantaClaw export");
    errors++;
  }

  // Verify ESM export
  const esmContent = fs.readFileSync(path.join(DIST, "index.mjs"), "utf-8");
  if (!esmContent.includes("SantaClaw")) {
    console.error("ESM build missing SantaClaw export");
    errors++;
  }

  if (errors > 0) {
    console.error(`\nValidation failed with ${errors} error(s)`);
    process.exit(1);
  }

  console.log("\nAll exports validated successfully");
}

validate();
