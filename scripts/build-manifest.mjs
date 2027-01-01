#!/usr/bin/env node
// Builds data/manifest.json from every data/*.tsv file and checks each one.
// Run locally:  node scripts/build-manifest.mjs     (the GitHub Action runs it on every push)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const SKIP = f => f === 'template.tsv' || f.startsWith('_');

function parse(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && cell === '') q = true;
    else if (c === '\t') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

const files = readdirSync(dir, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => /\.tsv$/i.test(f) && !SKIP(f.split('/').pop())).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const out = []; let warnings = 0, total = 0;
for (const file of files) {
  const rows = parse(readFileSync(join(dir, file), 'utf8'));
  const hs = (rows[0] || []).map(h => h.toLowerCase().replace(/\s+/g, ' ').trim());
  const need = [/^question/, /^option\s*a\b/, /^option\s*b\b/, /^option\s*c\b/, /^option\s*d\b/];
  const missing = need.filter(re => !hs.some(h => re.test(h))).length;
  const qi = hs.findIndex(h => /^question/.test(h));
  const items = missing ? 0 : rows.slice(1).filter(r => (r[qi] || '').trim()).length;
  if (missing) { warnings++; console.log(`::warning file=data/${file}::Missing required columns (Question, Option A-D). File ignored.`); }
  else if (!/^[^-]+-.+/.test(file.replace(/\.tsv$/i, '').replaceAll('/', '-'))) console.log(`::notice file=data/${file}::Name should look like Category-Topic.tsv (e.g. GenEd-Rizal.tsv).`);
  const col = name => hs.indexOf(name), mi = col('mnemonic'), ts = col('tf statement'), ta = col('tf answer');
  const body = missing ? [] : rows.slice(1).filter(r => (r[qi] || '').trim());
  const mn = mi < 0 ? 0 : body.filter(r => (r[mi] || '').trim()).length;
  const tf = ts < 0 || ta < 0 ? 0 : body.filter(r => (r[ts] || '').trim() && /^(true|false)$/i.test((r[ta] || '').trim())).length;
  out.push({ file, items, mn, tf, h: createHash('sha1').update(readFileSync(join(dir, file))).digest('hex').slice(0, 8) }); total += items;
}
writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString(), files: out.filter(f => f.items > 0) }, null, 2) + '\n');
console.log(`manifest.json: ${out.filter(f => f.items > 0).length} topic file(s), ${total} question(s), ${warnings} warning(s)`);
