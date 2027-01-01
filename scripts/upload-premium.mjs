#!/usr/bin/env node
// Copies every EngMajor TSV into Firestore premium/{topicKey}.
// Setup: npm i firebase-admin
// Run:   GOOGLE_APPLICATION_CREDENTIALS=/path/key.json node scripts/upload-premium.mjs [--dry]
// Never commit the service-account key.
import fs from "node:fs";

const dry = process.argv.includes("--dry");
const { files } = JSON.parse(fs.readFileSync("data/manifest.json", "utf8"));
const docs = files.filter((f) => f.file.startsWith("EngMajor/")).map((f) => {
  const [cat, ...names] = f.file.replace(/\.tsv$/i, "").split("/");
  const keep = names.length > 1 && names.at(-1) === "General" ? names.slice(0, -1) : names;
  return { key: `${cat}-${keep.join("--")}`, text: fs.readFileSync(`data/${f.file}`, "utf8") };
});
if (new Set(docs.map((d) => d.key)).size !== docs.length) throw new Error("Duplicate topic keys");
if (!dry) {
  const { initializeApp } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  initializeApp();
  const db = getFirestore();
  for (const d of docs) await db.doc(`premium/${d.key}`).set({ text: d.text });
}
console.log(`${dry ? "Would upload" : "Uploaded"} ${docs.length} banks`);
