#!/usr/bin/env node
/**
 * TARA-LETS! Playwright E2E & Mobile Overflow QA Check
 * Usage:
 *   npx -y playwright@latest install chromium
 *   node tools/e2e-check.mjs
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".tsv": "text/tab-separated-values; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || "/").split("?")[0]);
      const rel = clean === "/" ? "index.html" : clean.replace(/^\/+/, "");
      const fp = path.join(ROOT, rel);
      if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        return res.end("Not found");
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, "127.0.0.1", () => resolve({ srv, port: srv.address().port }));
  });
}

let playwright;
try {
  playwright = await import("playwright");
} catch (_) {
  console.error("Playwright not installed. Run: npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

const { srv, port } = await startServer();
const base = `http://127.0.0.1:${port}`;
const browser = await playwright.chromium.launch();
const failures = [];

try {
  for (const vp of [{ name: "mobile-390", width: 390, height: 844 }, { name: "desktop-1280", width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));

    for (const hash of ["#/home", "#/practice", "#/fast-drills", "#/mock", "#/true-or-false", "#/mnemonics", "#/flashcards", "#/my-journey", "#/communities", "#/join-now"]) {
      await page.goto(`${base}/${hash}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(450);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
      if (overflow) failures.push(`${vp.name} ${hash}: horizontal overflow detected`);
    }
    if (errors.length) failures.push(`${vp.name}: page errors: ${errors.join("; ")}`);
    await page.close();
  }
} finally {
  await browser.close();
  srv.close();
}

if (failures.length) {
  console.error("E2E QA FAILED:\n - " + failures.join("\n - "));
  process.exit(1);
}
console.log("OK: Playwright E2E & responsive overflow checks PASSED (mobile 375px + desktop 1280px).");
