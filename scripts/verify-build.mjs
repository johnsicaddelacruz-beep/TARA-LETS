#!/usr/bin/env node
/**
 * TARA-LETS! Pre-Deploy Guardrail (#17)
 * Runs before GitHub Pages deploys: checks JS syntax, CSS braces, ICON/PR_SVG keys,
 * data-act/data-chg/data-submit handler bindings, PWA/SEO files, and TSV bank integrity.
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const fail = (msg) => { console.error("FAIL:", msg); process.exitCode = 1; };
const ok = (msg) => console.log("OK:", msg);

// 1. Required files
const reqFiles = [
  "index.html", "src/css/styles.css", "src/js/app.js", "src/js/admin.js", "sw.js",
  "manifest.webmanifest", "robots.txt", "sitemap.xml", "404.html",
  "firebase/firestore.rules", "data/manifest.json", "icons/og-share.png",
  "assets/qr-gcash.png.jpg", "assets/qr-bank.png.jpg",
];
for (const f of reqFiles) {
  if (!fs.existsSync(f)) fail(`Missing required file: ${f}`);
}
if (!process.exitCode) ok(`All ${reqFiles.length} required core/PWA/SEO files present`);

// 2. JS syntax check
for (const js of ["src/js/app.js", "src/js/admin.js", "sw.js"]) {
  try {
    execFileSync(process.execPath, ["--check", js], { stdio: "pipe" });
    ok(`JS syntax valid: ${js}`);
  } catch (e) {
    fail(`JS syntax error in ${js}: ${e.stderr?.toString() || e.message}`);
  }
}

// 3. CSS brace balance
const css = fs.readFileSync("src/css/styles.css", "utf8");
let depth = 0, minDepth = 0;
for (const ch of css) { if (ch === "{") depth++; else if (ch === "}") { depth--; if (depth < minDepth) minDepth = depth; } }
if (depth !== 0 || minDepth < 0) fail(`styles.css unbalanced braces (depth=${depth}, min=${minDepth})`);
else ok(`styles.css braces balanced (${Buffer.byteLength(css)} bytes)`);

// 4. JSON validation
for (const jf of ["manifest.webmanifest", "data/manifest.json"]) {
  try { JSON.parse(fs.readFileSync(jf, "utf8")); ok(`Valid JSON: ${jf}`); }
  catch (e) { fail(`Invalid JSON in ${jf}: ${e.message}`); }
}

// 5. ICON, PR_SVG & data-act/chg/submit integrity across index.html + app.js + admin.js
const html = fs.readFileSync("index.html", "utf8");
const appJs = fs.readFileSync("src/js/app.js", "utf8");
const adminJs = fs.readFileSync("src/js/admin.js", "utf8");
const allSrc = html + "\n" + appJs + "\n" + adminJs;

const iconBlock = appJs.match(/const ICONS? = \{([\s\S]*?)\};/);
const iconKeys = new Set(iconBlock ? [...iconBlock[1].matchAll(/([a-zA-Z0-9_]+)\s*:/g)].map((m) => m[1]) : []);
const usedIcons = [...allSrc.matchAll(/\bico\(\s*["']([a-zA-Z0-9_]+)["']/g)].map((m) => m[1]);
const missingIcons = [...new Set(usedIcons.filter((k) => !iconKeys.has(k)))];
if (missingIcons.length) fail(`Missing ICON keys: ${missingIcons.join(", ")}`);
else ok(`All ${new Set(usedIcons).size} referenced ICON keys exist`);

const prSvgBlock = adminJs.match(/const PR_SVG = \{([\s\S]*?)\};/);
const prSvgKeys = new Set(prSvgBlock ? [...prSvgBlock[1].matchAll(/([a-zA-Z0-9_]+)\s*:/g)].map((m) => m[1]) : []);
const usedPrSvg = [...adminJs.matchAll(/\bPR_SVG\.([a-zA-Z0-9_]+)/g)].map((m) => m[1]);
const missingPrSvg = [...new Set(usedPrSvg.filter((k) => !prSvgKeys.has(k)))];
if (missingPrSvg.length) fail(`Missing PR_SVG keys: ${missingPrSvg.join(", ")}`);
else ok(`All ${new Set(usedPrSvg).size} referenced PR_SVG keys exist`);

const definedActs = new Set([...allSrc.matchAll(/\bA\.([a-zA-Z0-9_]+)\s*=/g)].map((m) => m[1]));
// Also include stub array entries in app.js
for (const m of appJs.matchAll(/["']([a-zA-Z0-9_]+)["']/g)) {
  if (["qotdposter", "fbkit", "present", "pptopen", "admute", "adbadge"].includes(m[1])) definedActs.add(m[1]);
}
const usedActs = [...allSrc.matchAll(/data-(?:act|chg|submit)=["']([a-zA-Z0-9_]+)["']/g)].map((m) => m[1]);
const missingActs = [...new Set(usedActs.filter((k) => !definedActs.has(k)))];
if (missingActs.length) fail(`Missing A.* action handlers: ${missingActs.join(", ")}`);
else ok(`All ${new Set(usedActs).size} data-act/chg/submit handlers exist`);

// 6. Ensure index.html references styles.css & app.js and does NOT eagerly load admin.js
if (!html.includes('href="src/css/styles.css"') || !html.includes('src="src/js/app.js"')) fail("index.html missing styles.css or app.js link");
else if (html.includes('src="src/js/admin.js"')) fail("index.html should NOT eagerly load admin.js (must stay lazy-loaded)");
else ok("Modular split verified (index.html -> styles.css + app.js; admin.js lazy-loaded)");

// Data folders that differ only by stray spaces show up as duplicate subtopics
const padded = fs.readdirSync("data", { recursive: true }).filter((p) => String(p).split(/[\\/]/).some((s) => s !== s.trim()));
if (padded.length) fail(`Data paths with leading/trailing spaces: ${padded.slice(0, 3).join(" | ")}`);
else ok("No data paths with stray spaces");

// 7. Run TSV Bank Quality Audit
if (fs.existsSync("scripts/audit-banks.mjs")) {
  try {
    const out = execFileSync(process.execPath, ["scripts/audit-banks.mjs"], { encoding: "utf8" });
    if (/Malformed rows:\s*0\b/.test(out) && /Missing rationales?:\s*0\b/.test(out)) {
      ok("TSV bank audit passed (0 malformed rows, 0 missing rationales)");
    } else {
      fail("TSV bank audit reported malformed rows or missing rationales:\n" + out);
    }
  } catch (e) {
    fail("TSV bank audit crashed: " + (e.message || e));
  }
}

if (process.exitCode) {
  console.error("\nPre-deploy verification FAILED.");
} else {
  console.log("\nAll pre-deploy checks PASSED!");
}
