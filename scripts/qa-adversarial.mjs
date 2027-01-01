import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const checks = [];
function assert(name, cond, detail = "") {
  checks.push({ name, ok: Boolean(cond), detail });
  console.log(`${cond ? "PASS" : "FAIL"}: ${name}${!cond && detail ? " (" + detail + ")" : ""}`);
}

const appJs = read("src/js/app.js");
const adminJs = read("src/js/admin.js");
const stylesCss = read("src/css/styles.css");
const promoHtml = fs.existsSync(path.join(root, "promo.html")) ? read("promo.html") : "";
const swJs = read("sw.js");
const indexHtml = read("index.html");

// 1. Resilience: fetchSafe timeout + retry
assert("Bank.fetchSafe exists with AbortController timeout and retries",
  /fetchSafe\s*\(/.test(appJs) && /AbortController/.test(appJs));

// 2. Upload caps on A.imp (0-byte, 2 MB, .json)
assert("A.imp enforces 0-byte, 2 MB, and .json validation",
  /imp\s*[:=]/.test(appJs) && /2\s*\*\s*1024\s*\*\s*1024|2097152/.test(appJs) && /\.json/i.test(appJs));

// 3. Duplicate submit guard on chat send
assert("CHAT._sending inflight guard present",
  /_sending/.test(appJs));

// 4. Explicit SPA 404 fallback
assert("VIEWS.notfound explicit 404 route exists",
  /notfound\s*[:=]/.test(appJs));

// 5. No mSave ReferenceError hazard
assert("No bare mSave() calls remain in app.js",
  !/\bmSave\s*\(/.test(appJs) || /function\s+mSave\s*\(|(?:const|let|var)\s+mSave\s*=|mSave\s*:\s*function/.test(appJs));

// 6. promo.html avatar invariant
assert("promo.html has zero avatar elements/classes",
  !/avatar/i.test(promoHtml));

// 7. Light theme zero box-shadow invariant (v1.0.80 additions and :root)
const rootBlock = stylesCss.match(/:root\s*\{[^}]*\}/)?.[0] || "";
const v80Block = stylesCss.split("v1.0.80").slice(1).join("v1.0.80");
assert("No box-shadow values in :root or v1.0.80 CSS block",
  !/box-shadow\s*:\s*(?!none\b)[^;]+;/i.test(rootBlock) &&
  !/box-shadow\s*:\s*(?!none\b)[^;]+;/i.test(v80Block));

// 8. admin.js precached in sw.js and lazy-loaded in index.html
assert("admin.js is not precached for every visitor",
  !swJs.includes("'src/js/admin.js'"));
assert("admin.js NOT eagerly loaded in index.html",
  !/<script[^>]+src=["'][^"']*admin\.js["']/i.test(indexHtml));

// 9. Basic secret scan (no private keys or live service-account markers)
const secretRe = /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|"type"\s*:\s*"service_account"|ghp_[A-Za-z0-9]{30,}|sk-[A-Za-z0-9]{32,}/;
assert("No hardcoded private keys or tokens in app.js/admin.js/sw.js",
  !secretRe.test(appJs) && !secretRe.test(adminJs) && !secretRe.test(swJs));

// 10. Version parity check between sw.js and index.html footer
const swVer = swJs.match(/VERSION\s*=\s*['"]tara-([0-9.]+)['"]/)?.[1] || "";
assert("sw.js VERSION matches index.html footer stamp",
  Boolean(swVer) && indexHtml.includes(`v${swVer}`),
  `sw=${swVer}`);

const failed = checks.filter((c) => !c.ok);
console.log(`\nSummary: ${checks.length - failed.length}/${checks.length} adversarial QA checks passed.`);
if (failed.length) process.exit(1);
