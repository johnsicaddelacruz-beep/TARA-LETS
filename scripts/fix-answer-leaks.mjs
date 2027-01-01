#!/usr/bin/env node
// Blanks the correct answer where it is repeated inside its own question.
// Preview: node scripts/fix-answer-leaks.mjs          (changes nothing)
// Apply:   node scripts/fix-answer-leaks.mjs --write  (then review with git diff)
import fs from "node:fs";
import path from "node:path";

const write = process.argv.includes("--write");
const SKIP = /^(all of the above|none of the above|both [a-d] and [a-d]|all of these|none of these|true|false|yes|no)$/i;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".tsv") ? [path.join(d, e.name)] : []);

let total = 0;
for (const file of walk("data")) {
  const lines = fs.readFileSync(file, "utf8").split("\n"); // any \r stays on the last cell
  const head = lines[0].replace(/^\uFEFF/, "").trimEnd().split("\t");
  const named = head.includes("Question");
  const qi = named ? head.indexOf("Question") : 2;
  const oi = named ? head.indexOf("Option A") : 5;
  const ai = named ? head.indexOf("Correct Answer") : 9;
  if (!named && head.length !== 17) continue;
  let changed = false;
  for (let i = named ? 1 : 0; i < lines.length; i++) {
    const c = lines[i].split("\t");
    const k = "ABCD".indexOf((c[ai] || "").trim().toUpperCase());
    const ans = k < 0 ? "" : (c[oi + k] || "").trim();
    if (ans.length < 4 || SKIP.test(ans)) continue;
    const esc = ans.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    const word = `(?<![\\w])${esc}(?![\\w])`;
    const out = c[qi]
      .replace(new RegExp(`\\s*\\(\\s*${word}\\s*\\)`, "gi"), "") // "(answer)" is dropped
      .replace(new RegExp(word, "gi"), "_____");
    if (out === c[qi]) continue;
    total++;
    console.log(`${file}:${i + 1}  [${ans}]\n  - ${c[qi]}\n  + ${out}`);
    c[qi] = out;
    lines[i] = c.join("\t");
    changed = true;
  }
  if (write && changed) fs.writeFileSync(file, lines.join("\n"));
}
console.log(`${total} question(s) ${write ? "changed" : "would change"}`);
