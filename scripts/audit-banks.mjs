#!/usr/bin/env node
/**
 * TARA-LETS! Zero-Dependency TSV Question Bank Auditor (scripts/audit-banks.mjs)
 * Scans all TSV files in data/ for:
 *  - Malformed rows / missing options / invalid answer keys
 *  - Missing rationales
 *  - Duplicate question stems
 *  - Answer-in-question text leaks (also masked at runtime by maskAnswerLeak)
 *  - Answer-key distribution balance (A/B/C/D)
 *
 * Usage: node scripts/audit-banks.mjs
 */
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.resolve("data");
const LEAK_SKIP = /^(all of the above|none of the above|both [a-d] and [a-d]|all of these|none of these|true|false|yes|no)$/i;

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(full));
    else if (ent.name.endsWith(".tsv")) out.push(full);
  }
  return out.sort();
}

function hasAnswerLeak(stem, ansText) {
  const ans = String(ansText || "").trim();
  if (!stem || ans.length < 4 || LEAK_SKIP.test(ans)) return false;
  const escRe = ans.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const re = new RegExp(`(?:\\(\\s*)?(?<![\\w])${escRe}(?![\\w])(?:\\s*\\))?`, "i");
  return re.test(stem);
}

const files = walk(DATA_DIR);
const seenStems = new Map();
const stats = {
  files: files.length,
  totalQs: 0,
  badRows: 0,
  missingRat: 0,
  duplicates: 0,
  leaks: 0,
  ansDist: [0, 0, 0, 0],
  lots: 0,
  hots: 0,
};
const sampleIssues = [];

for (const file of files) {
  const rel = path.relative(DATA_DIR, file);
  const raw = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) continue;
  const head = lines[0].split("\t").map((h) => h.trim().toLowerCase());
  const col = (...pats) => head.findIndex((h) => pats.some((p) => (p instanceof RegExp ? p.test(h) : h.includes(p))));
  const iq = col(/^question/, "stem");
  const ia = col(/^option a/, "choice a");
  const ib = col(/^option b/, "choice b");
  const ic = col(/^option c/, "choice c");
  const id = col(/^option d/, "choice d");
  const ians = col(/^correct/, /^answer/);
  const ilv = col("cognitive", "level", "bloom");
  const ir = [col("rationale a", "why a"), col("rationale b", "why b"), col("rationale c", "why c"), col("rationale d", "why d")];

  if (Math.min(iq, ia, ib, ic, id, ians) < 0) {
    stats.badRows++;
    if (sampleIssues.length < 15) sampleIssues.push(`HEADER ${rel}: missing required columns`);
    continue;
  }

  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split("\t").map((x) => x.trim());
    const q = (c[iq] || "").replace(/^"|"$/g, "");
    const opts = [c[ia] || "", c[ib] || "", c[ic] || "", c[id] || ""];
    const ansRaw = (c[ians] || "").trim().toUpperCase();
    const aIdx = "ABCD".indexOf(ansRaw[0] || "");
    if (!q || opts.some((o) => !o) || aIdx < 0) {
      stats.badRows++;
      if (sampleIssues.length < 15) sampleIssues.push(`ROW ${rel}:${i + 1}: incomplete question/options/key`);
      continue;
    }
    stats.totalQs++;
    stats.ansDist[aIdx]++;
    const lv = (c[ilv] || "").toUpperCase();
    if (lv.includes("HOTS")) stats.hots++;
    else stats.lots++;

    const ratIdx = ir[aIdx];
    if (ratIdx >= 0 && !(c[ratIdx] || "").trim()) stats.missingRat++;

    const norm = q.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seenStems.has(norm)) {
      stats.duplicates++;
    } else {
      seenStems.set(norm, `${rel}:${i + 1}`);
    }

    if (hasAnswerLeak(q, opts[aIdx])) {
      stats.leaks++;
      if (sampleIssues.length < 15) sampleIssues.push(`LEAK ${rel}:${i + 1}: "${opts[aIdx]}" in stem`);
    }
  }
}

console.log("=== TARA-LETS! TSV Question Bank Audit ===");
console.log(`Files scanned:     ${stats.files}`);
console.log(`Valid questions:   ${stats.totalQs} (LOTS: ${stats.lots}, HOTS: ${stats.hots})`);
console.log(`Malformed rows:    ${stats.badRows}`);
console.log(`Duplicate stems:   ${stats.duplicates}`);
console.log(`Missing rationale: ${stats.missingRat}`);
console.log(`Answer-in-stem:    ${stats.leaks} (auto-masked at runtime by maskAnswerLeak)`);
console.log(`Answer key dist:   A=${stats.ansDist[0]} B=${stats.ansDist[1]} C=${stats.ansDist[2]} D=${stats.ansDist[3]}`);
if (sampleIssues.length) {
  console.log("\nSample findings (first 15):");
  for (const s of sampleIssues) console.log("  -", s);
}
