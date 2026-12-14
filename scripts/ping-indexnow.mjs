import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const HOST = "barometre-facturx.com";
const ORIGIN = `https://${HOST}`;
const KEY = "557f024a41a6745fbdf9c779293038f6";
const KEY_FILE = path.join(ROOT, "public", `${KEY}.txt`);
const CHANGED_URLS_FILE = path.join(ROOT, "data", "history", "last-changed-urls.json");
const SITEMAP_DIST_FILE = path.join(ROOT, "dist", "sitemap.xml");

function parseArgs(argv) {
  const flags = {
    dryRun: false,
    bestEffort: false,
    fromHistory: false,
    allAnalyses: false,
    urls: [],
  };
  for (const arg of argv) {
    if (arg === "--dry-run") flags.dryRun = true;
    else if (arg === "--best-effort") flags.bestEffort = true;
    else if (arg === "--from-history") flags.fromHistory = true;
    else if (arg === "--all-analyses") flags.allAnalyses = true;
    else if (arg.startsWith("https://")) flags.urls.push(arg);
  }
  return flags;
}

function collectUrls(flags) {
  const collected = new Set();

  for (const u of flags.urls) {
    collected.add(u);
  }

  if (flags.fromHistory && fs.existsSync(CHANGED_URLS_FILE)) {
    const data = JSON.parse(fs.readFileSync(CHANGED_URLS_FILE, "utf-8"));
    for (const u of data.urls ?? []) {
      collected.add(u);
    }
  }

  if (flags.allAnalyses && fs.existsSync(SITEMAP_DIST_FILE)) {
    const xml = fs.readFileSync(SITEMAP_DIST_FILE, "utf-8");
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const loc = m[1];
      if (loc.includes("/analyses/") || loc === `${ORIGIN}/`) {
        collected.add(loc);
      }
    }
    collected.add(`${ORIGIN}/feed.xml`);
    collected.add(`${ORIGIN}/sitemap.xml`);
  }

  // Strict host allowlist: never submit foreign or malformed URLs
  const validated = [];
  for (const raw of collected) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "https:" && parsed.hostname === HOST) {
        validated.push(parsed.toString());
      }
    } catch {
      // Ignore malformed URL
    }
  }

  return validated.slice(0, 100);
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(KEY_FILE)) {
    throw new Error(`Missing IndexNow key file: ${KEY_FILE}`);
  }
  const fileKey = fs.readFileSync(KEY_FILE, "utf-8").trim();
  if (fileKey !== KEY) {
    throw new Error(`IndexNow key file mismatch in ${KEY_FILE}`);
  }

  const urlList = collectUrls(flags);
  if (urlList.length === 0) {
    console.log("[IndexNow] No eligible URLs to submit.");
    return;
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: `${ORIGIN}/${KEY}.txt`,
    urlList,
  };

  if (flags.dryRun) {
    console.log("[IndexNow] DRY RUN payload:", JSON.stringify(payload, null, 2));
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const bodyText = await res.text();
    console.log(`[IndexNow] HTTP ${res.status} (${urlList.length} URLs submitted) ${bodyText ? `- ${bodyText.slice(0, 160)}` : ""}`);
    if (res.status !== 200 && res.status !== 202 && !flags.bestEffort) {
      process.exitCode = 1;
    }
  } catch (err) {
    console.warn(`[IndexNow] Network error: ${err instanceof Error ? err.message : String(err)}`);
    if (!flags.bestEffort) {
      process.exitCode = 1;
    }
  }
}

main();
