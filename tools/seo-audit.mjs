import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

let passed = 0;
let failed = 0;
function check(name, ok, detail = "") {
  if (ok) {
    passed++;
    console.log(`PASS: ${name}`);
  } else {
    failed++;
    console.log(`FAIL: ${name}${detail ? " (" + detail + ")" : ""}`);
  }
}

// 1. Required SEO / GEO / AEO files
for (const f of ["robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt", "404.html", "manifest.webmanifest"]) {
  check(`File exists: ${f}`, fs.existsSync(path.join(root, f)));
}

// 2. robots.txt checks
const robots = read("robots.txt");
check("robots.txt declares Sitemap URL", /Sitemap:\s*https:\/\/tara-lets\.online\/sitemap\.xml/.test(robots));
check("robots.txt welcomes AI crawlers", /OAI-SearchBot/.test(robots) && /PerplexityBot/.test(robots) && /ClaudeBot/.test(robots));
check("robots.txt references llms.txt", /llms\.txt/.test(robots));

// 3. sitemap.xml checks
const sitemap = read("sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
check("sitemap.xml has >= 3 canonical URLs", locs.length >= 3, `count=${locs.length}`);
check("sitemap.xml has no hash fragment URLs", locs.every((u) => !u.includes("#")));
check("sitemap.xml has valid ISO lastmod dates", lastmods.length === locs.length && lastmods.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));

// 4. HTML metadata & JSON-LD checks
for (const file of ["index.html", "promo.html"]) {
  const html = read(file);
  check(`${file} has <title>`, /<title>[^<]{10,}<\/title>/.test(html));
  check(`${file} has meta description`, /<meta\s+name="description"\s+content="[^"]{40,}"/.test(html));
  check(`${file} has canonical link`, /<link\s+rel="canonical"\s+href="https:\/\/tara-lets\.online\//.test(html));
  check(`${file} has OpenGraph tags`, /og:title/.test(html) && /og:description/.test(html) && /og:image/.test(html) && /og:url/.test(html));
  check(`${file} has Twitter Card tags`, /twitter:card/.test(html) && /twitter:title/.test(html) && /twitter:image/.test(html));

  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  check(`${file} has valid JSON-LD schema`, ldMatches.length > 0 && ldMatches.every((m) => {
    try { JSON.parse(m[1]); return true; } catch (_) { return false; }
  }));
}

// 5. Hreflang & 404 hygiene
const indexHtml = read("index.html");
const promoHtml = read("promo.html");
const page404 = read("404.html");
check("index.html has hreflang en-PH and x-default", /hreflang="en-PH"/.test(indexHtml) && /hreflang="x-default"/.test(indexHtml));
check("index.html JSON-LD includes Organization, WebSite, WebApplication, FAQPage, BreadcrumbList",
  ["Organization", "WebSite", "WebApplication", "FAQPage", "BreadcrumbList"].every((t) => indexHtml.includes(`"@type": "${t}"`)));
check("404.html has noindex robots directive", /<meta\s+name="robots"\s+content="noindex"/.test(page404));
check("promo.html has zero avatar references", !/avatar/i.test(promoHtml));

// 6. Em/en dash check in SEO/AI discovery files
for (const f of ["llms.txt", "llms-full.txt"]) {
  check(`${f} has no em/en dashes`, !/[—–]/.test(read(f)));
}

console.log(`\nSEO Audit Summary: ${passed}/${passed + failed} checks passed.`);
if (failed) process.exit(1);
