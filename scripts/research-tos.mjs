#!/usr/bin/env node
/**
 * TARA-LETS! Local CLI Research Helper (Firecrawl + Perplexity)
 * Keeps secret API keys safely in your local environment (NEVER in public frontend JS).
 *
 * Usage:
 *   export FIRECRAWL_API_KEY="fc-..."
 *   node scripts/research-tos.mjs scrape "https://www.prc.gov.ph/..."
 *
 *   export PERPLEXITY_API_KEY="pplx-..."
 *   node scripts/research-tos.mjs verify "Under RA 10533, what is spiral progression?"
 */
const [cmd, ...rest] = process.argv.slice(2);
const arg = rest.join(" ").trim();

if (!cmd || !arg) {
  console.log("Usage:\n  node scripts/research-tos.mjs scrape <url>\n  node scripts/research-tos.mjs verify \"<question or topic>\"");
  process.exit(0);
}

if (cmd === "scrape") {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) { console.error("Missing FIRECRAWL_API_KEY env var."); process.exit(1); }
  const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ url: arg, formats: ["markdown"] }),
  });
  const data = await res.json();
  if (!res.ok) { console.error("Firecrawl error:", data); process.exit(1); }
  console.log(data?.data?.markdown || JSON.stringify(data, null, 2));
} else if (cmd === "verify") {
  const key = process.env.PERPLEXITY_API_KEY;
  if (!key) { console.error("Missing PERPLEXITY_API_KEY env var."); process.exit(1); }
  const res = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "sonar",
      messages: [
        { role: "system", content: "You are a Philippine LET/LEPT academic fact-checker. Give a concise, verified answer with official DepEd/PRC references." },
        { role: "user", content: arg },
      ],
    }),
  });
  const data = await res.json();
  if (!res.ok) { console.error("Perplexity error:", data); process.exit(1); }
  console.log(data?.choices?.[0]?.message?.content || "");
  if (Array.isArray(data?.citations) && data.citations.length) {
    console.log("\nCitations:\n" + data.citations.map((c, i) => `${i + 1}. ${c}`).join("\n"));
  }
} else {
  console.error("Unknown command:", cmd);
  process.exit(1);
}
