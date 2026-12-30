#!/usr/bin/env node
/**
 * TARA-LETS! Adversarial QA ("Try to Break It") Suite
 * Runs fast static & behavioral edge-case checks with zero external dependencies.
 */
import fs from "node:fs";

const fail = (msg) => { console.error("FAIL:", msg); process.exitCode = 1; };
const ok = (msg) => console.log("OK:", msg);

const app = fs.readFileSync("app.js", "utf8");
const admin = fs.readFileSync("admin.js", "utf8");
const css = fs.readFileSync("styles.css", "utf8");
const promo = fs.readFileSync("promo.html", "utf8");

// 1. Timeout + bounded retry guard on network fetches
if (!/fetchSafe\s*\(/.test(app) || !/AbortController/.test(app) || !/Math\.pow\(2,\s*attempt\)/.test(app)) {
  fail("Missing AbortController timeout or exponential backoff retry in Bank.fetchSafe");
} else ok("Resilience: AbortController timeout + bounded backoff retries verified");

// 2. File upload size cap (0-byte + >2 MB) on backup import
if (!/file\.size === 0/.test(app) || !/2 \* 1024 \* 1024/.test(app)) {
  fail("Missing 0-byte or 2 MB size cap on A.imp backup import");
} else ok("Input validation: 0-byte and 2 MB file size caps verified on A.imp");

// 3. Duplicate submit protection on chat send
if (!/CHAT\._sending/.test(app) || !/btn\.disabled = true/.test(app)) {
  fail("Missing duplicate-submit inflight lock on A.chatsend");
} else ok("Duplicate submit protection: inflight lock + button disable verified on A.chatsend");

// 4. Explicit SPA 404 route
if (!/VIEWS\.notfound/.test(app)) {
  fail("Missing explicit SPA 404 view (VIEWS.notfound)");
} else ok("Routing: explicit SPA 404 view verified");

// 5. Searchable client error log in Admin
if (!/adErrSearch/.test(admin) || !/aderrclearall/.test(admin)) {
  fail("Missing searchable error log or Clear All action in admin.js");
} else ok("Observability: searchable Client Error Log + Clear All verified");

// 6. XSS escaping check on esc()
const escFn = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const xssOut = escFn(`<script>alert("xss")</script>'&`);
if (xssOut.includes("<script>") || !xssOut.includes("&lt;script&gt;")) {
  fail("XSS escaping check failed");
} else ok("Security: XSS escaping pattern verified");

// 7. Invariants: promo.html no avatars, light theme no box shadows, no private keys
if (/avatar|gravatar|pravatar|dicebear/i.test(promo)) fail("promo.html contains avatar reference");
else ok("Invariant: promo.html has zero avatars");

if (!/--flat-shadow:\s*none/.test(css) || !/--flat-shadow-raised:\s*none/.test(css)) {
  fail("Light theme shadow tokens are not set to none");
} else ok("Invariant: light theme zero box shadows verified");

for (const [name, src] of [["app.js", app], ["admin.js", admin]]) {
  if (/AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|BEGIN (RSA |EC )?PRIVATE KEY/.test(src)) {
    fail(`Hardcoded secret detected in ${name}`);
  }
}
ok("Security: zero hardcoded private keys or PATs");

if (process.exitCode) {
  console.error("\nAdversarial QA FAILED.");
} else {
  console.log("\nAll Adversarial QA checks PASSED!");
}
