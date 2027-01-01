#!/usr/bin/env node
// Edit the files in source/, then run this. --check fails if the built files are out of date.
import fs from "node:fs";
const check = process.argv.includes("--check");
for (const [dir, out] of [["source/app", "src/js/app.js"], ["source/css", "src/css/styles.css"]]) {
  const built = fs.readdirSync(dir).sort().map((f) => fs.readFileSync(`${dir}/${f}`, "utf8")).join("");
  if (!check) fs.writeFileSync(out, built);
  else if (built !== fs.readFileSync(out, "utf8")) { console.error(`${out} differs from ${dir}. Run: node scripts/build-bundle.mjs`); process.exit(1); }
  console.log(`OK ${out}`);
}
