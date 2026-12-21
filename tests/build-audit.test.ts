import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { METIERS } from "../src/data/metiers.ts";
import { PLATFORMS } from "../src/data/platforms.ts";
import { ALL_ANALYSES, PILLAR_ANALYSES, WEEKLY_BULLETINS } from "../src/data/analyses.ts";
import { simulateRecommendations } from "../src/lib/scoring.ts";
import { SITE } from "../src/config/site.ts";
import { getAllAffiliateMeta } from "../src/lib/affiliates.ts";
import { runGenerator } from "../scripts/generate-weekly-bulletin.mjs";

const DIST_DIR = path.resolve("dist");
const EXPECTED_HTML_PAGES = 56 + 1 + 1 + ALL_ANALYSES.length; // 56 core (incl. /kit-facturx-2027/) + 404.html + /analyses/ hub + pillar & weekly analyses
const EXPECTED_SITEMAP_URLS = EXPECTED_HTML_PAGES - 2; // minus noindex /embed/ and /404.html

function walkHtml(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkHtml(full));
    } else if (entry.name.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

describe("Static build output audit (dist/) — Super Board V3 Invariants", () => {
  it("generates all static HTML pages plus open datasets (JSON/CSV), feed.xml, IndexNow key, llms-full.txt, sitemap.xml, and strict CSP _headers", () => {
    assert.ok(fs.existsSync(DIST_DIR), "dist/ folder missing — run npm run build first");
    const htmlFiles = walkHtml(DIST_DIR);
    assert.equal(
      htmlFiles.length,
      EXPECTED_HTML_PAGES,
      `Expected ${EXPECTED_HTML_PAGES} static HTML pages (55 core + /analyses/ + ${ALL_ANALYSES.length} analyses), got ${htmlFiles.length}`
    );
    assert.equal(PILLAR_ANALYSES.length, 10, "Expected exactly 10 pillar money-keyword analyses");
    assert.ok(WEEKLY_BULLETINS.length >= 1, "Expected at least 1 living weekly bulletin");

    for (const requiredFile of [
      "sitemap.xml",
      "feed.xml",
      `${SITE.indexNowKey}.txt`,
      "llms.txt",
      "llms-full.txt",
      "robots.txt",
      "_headers",
      "favicon.svg",
      "og-image.png",
      path.join("js", "theme-init.js"),
      path.join("js", "analyses-filter.js"),
      path.join("donnees", "plateformes.json"),
      path.join("donnees", "plateformes.csv"),
    ]) {
      assert.ok(
        fs.existsSync(path.join(DIST_DIR, requiredFile)),
        `Required deployment/GEO file missing: dist/${requiredFile}`
      );
    }

    // Verify IndexNow key file exact contents
    const indexNowTxt = fs.readFileSync(path.join(DIST_DIR, `${SITE.indexNowKey}.txt`), "utf-8").trim();
    assert.equal(indexNowTxt, SITE.indexNowKey, "IndexNow key file content mismatch");

    // Verify RSS 2.0 feed.xml & llms.txt include /analyses/
    const feedXml = fs.readFileSync(path.join(DIST_DIR, "feed.xml"), "utf-8");
    assert.ok(feedXml.includes("<rss version=\"2.0\""), "feed.xml must be valid RSS 2.0");
    for (const a of ALL_ANALYSES) {
      assert.ok(feedXml.includes(`/analyses/${a.slug}/`), `feed.xml missing analysis ${a.slug}`);
    }
    const llmsTxt = fs.readFileSync(path.join(DIST_DIR, "llms.txt"), "utf-8");
    assert.ok(llmsTxt.includes("/analyses/") && llmsTxt.includes("/feed.xml"), "llms.txt must reference /analyses/ and /feed.xml");

    const ogStat = fs.statSync(path.join(DIST_DIR, "og-image.png"));
    assert.ok(ogStat.size > 20000, `og-image.png looks too small (${ogStat.size} bytes)`);

    // Strict CSP: zero unsafe-inline in script-src; embed explicitly detaches BOTH X-Frame-Options & CSP before frame-ancestors *
    const headersTxt = fs.readFileSync(path.join(DIST_DIR, "_headers"), "utf-8");
    assert.ok(!headersTxt.includes("script-src 'self' 'unsafe-inline'"), "CSP must not allow unsafe-inline scripts");
    assert.ok(
      headersTxt.includes("script-src 'self' https://static.cloudflareinsights.com;"),
      "CSP must enforce strict script-src 'self' + Cloudflare Insights beacon",
    );
    assert.ok(headersTxt.includes("frame-ancestors 'none'"), "/* must enforce frame-ancestors 'none'");
    assert.ok(headersTxt.includes("X-Frame-Options: DENY"), "/* must enforce X-Frame-Options: DENY");
    for (const embedRule of ["/embed\n", "/embed/*\n", "/embed\r\n", "/embed/*\r\n"]) {
      const idx = headersTxt.indexOf(embedRule);
      if (idx === -1) continue;
      const block = headersTxt.slice(idx, headersTxt.indexOf("\n\n", idx) === -1 ? headersTxt.length : headersTxt.indexOf("\n\n", idx));
      assert.ok(block.includes("! X-Frame-Options"), `${embedRule.trim()} must detach X-Frame-Options`);
      assert.ok(block.includes("! Content-Security-Policy"), `${embedRule.trim()} must detach global CSP to prevent duplicate frame-ancestors 'none'`);
      assert.ok(block.includes("frame-ancestors *"), `${embedRule.trim()} must set frame-ancestors *`);
      assert.ok(
        block.indexOf("! Content-Security-Policy") < block.indexOf("Content-Security-Policy:"),
        `${embedRule.trim()} must detach CSP BEFORE setting the replacement CSP`
      );
    }
    assert.ok(/\/embed\r?\n/.test(headersTxt) && /\/embed\/\*\r?\n/.test(headersTxt), "_headers must configure both /embed and /embed/*");

    // Verify robots.txt explicitly allows AI GEO bots (Google-Extended, ChatGPT-User)
    const robotsTxt = fs.readFileSync(path.join(DIST_DIR, "robots.txt"), "utf-8");
    assert.ok(robotsTxt.includes("Google-Extended"), "robots.txt must explicitly allow Google-Extended");
    assert.ok(robotsTxt.includes("ChatGPT-User"), "robots.txt must explicitly allow ChatGPT-User");

    // Verify embed loads live countdown script & countdown.js has no dead goatcounter stub
    const embedHtml = fs.readFileSync(path.join(DIST_DIR, "embed", "index.html"), "utf-8");
    assert.ok(embedHtml.includes("/js/countdown.js"), "/embed/index.html must load /js/countdown.js for live countdown");
    const countdownJs = fs.readFileSync(path.join(DIST_DIR, "js", "countdown.js"), "utf-8");
    assert.ok(!countdownJs.includes("goatcounter"), "countdown.js must not contain dead window.goatcounter stub");

    // Verify open dataset JSON parses cleanly with 9 platforms
    const openJson = JSON.parse(fs.readFileSync(path.join(DIST_DIR, "donnees", "plateformes.json"), "utf-8"));
    assert.equal(openJson.platforms_count, 9);
    assert.equal(openJson.license, "CC-BY-4.0");

    // Radical Clarity invariants: no duplicated lower dataviz band, return-magnet checklist & accountant share live,
    // mobile results-first active on /metier/* & /statut/*, external duel-switch.js on /comparatif/*
    const homeHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf-8");
    assert.ok(!homeHtml.includes('id="sim-dataviz-band"'), "Duplicate #sim-dataviz-band must stay removed");
    assert.ok(homeHtml.includes('id="sim-checklist-bar"'), "Local 2027 checklist bar missing on Home");
    assert.ok(homeHtml.includes('id="sim-acct-mailto"'), "Accountant mailto share missing under #1 on Home");
    assert.ok(homeHtml.includes('id="sim-expert-drawer"'), "Collapsed expert <details> drawer missing on Home");

    const btpHtml = fs.readFileSync(path.join(DIST_DIR, "metier", "artisan-btp", "index.html"), "utf-8");
    assert.ok(btpHtml.includes("order-first"), "/metier/* must wire resultsFirstOnMobile via order-first");
    const statutHtml = fs.readFileSync(path.join(DIST_DIR, "statut", "micro-entreprise", "index.html"), "utf-8");
    assert.ok(statutHtml.includes("order-first"), "/statut/* must wire resultsFirstOnMobile via order-first");

    const duelHtml = fs.readFileSync(path.join(DIST_DIR, "comparatif", "pennylane-vs-axonaut", "index.html"), "utf-8");
    assert.ok(duelHtml.includes("/js/duel-switch.js"), "/comparatif/* must load external CSP-safe /js/duel-switch.js");
    assert.ok(duelHtml.includes('id="duel-top-cta-a"') && duelHtml.includes('role="status"'), "/comparatif/* must wire live winner CTA swap & aria-live status");
    assert.ok(fs.existsSync(path.join(DIST_DIR, "js", "duel-switch.js")), "dist/js/duel-switch.js missing");
  });

  it("enforces exact route-sitemap-canonical equality, trailing-slash internal links, D.111-7 order, and zero leaks", () => {
    const htmlFiles = walkHtml(DIST_DIR);
    const slopRegex = /Lorem ipsum|Acme Corp|John Doe|[🚀⚡🔥💡🎯]/u;

    // Collect sitemap locs
    const sitemap = fs.readFileSync(path.join(DIST_DIR, "sitemap.xml"), "utf-8");
    const sitemapUrls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    assert.equal(
      sitemapUrls.size,
      EXPECTED_SITEMAP_URLS,
      `Expected ${EXPECTED_SITEMAP_URLS} URLs in sitemap.xml, got ${sitemapUrls.size}`
    );

    // Verify all analyses exist & satisfy SERP CTR + Position 0 GEO + mathematical consistency invariants
    assert.ok(fs.existsSync(path.join(DIST_DIR, "analyses", "index.html")), "Missing /analyses/ hub");
    const freePaNames = PLATFORMS.filter((p) => p.paStatus === "PA_IMMATRICULEE" && p.freeTierAvailable).map((p) => p.name);
    for (const a of ALL_ANALYSES) {
      assert.ok(a.seoTitle.length <= 60, `SERP title > 60 chars (${a.seoTitle.length}) on ${a.slug}: "${a.seoTitle}"`);
      assert.ok(
        a.metaDescription.length >= 140 && a.metaDescription.length <= 160,
        `Meta description out of 140..160 range (${a.metaDescription.length}) on ${a.slug}`
      );
      const verdictWords = a.keyVerdict.trim().split(/\s+/).filter((w) => /[A-Za-zÀ-ÿ0-9]/.test(w)).length;
      assert.ok(
        verdictWords >= 40 && verdictWords <= 55,
        `Position 0 keyVerdict out of 40..55 words (${verdictWords}) on ${a.slug}`
      );
      // Claude P0 consistency check: live computed #1 platform MUST appear in keyVerdict (zero contradiction!)
      const computedTop1 = simulateRecommendations(a.simulatorPreset, 1)[0];
      assert.ok(
        computedTop1 && a.keyVerdict.includes(computedTop1.platform.name),
        `Position 0 keyVerdict on ${a.slug} must cite computed #1 (${computedTop1?.platform.name})`
      );
      if (a.slug === "auto-entrepreneur-plateforme-agreee-gratuite") {
        for (const paName of freePaNames) {
          assert.ok(a.keyVerdict.includes(paName), `Dossier #1 keyVerdict missing free PA ${paName}`);
        }
      }
      const artPath = path.join(DIST_DIR, "analyses", a.slug, "index.html");
      assert.ok(fs.existsSync(artPath), `Missing analysis page: /analyses/${a.slug}/`);
      const artHtml = fs.readFileSync(artPath, "utf-8");
      assert.ok(artHtml.includes('"@type":"TechArticle"'), `Missing TechArticle JSON-LD in /analyses/${a.slug}/`);
      assert.ok(artHtml.includes("<table"), `Missing first-screen comparison table in /analyses/${a.slug}/`);
    }

    // Verify all 28 métier directories exist
    for (const m of METIERS) {
      assert.ok(
        fs.existsSync(path.join(DIST_DIR, "metier", m.slug, "index.html")),
        `Missing métier page: /metier/${m.slug}/`
      );
    }

    const indexableCanonicals = new Set<string>();

    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, "utf-8");
      const relFile = path.relative(DIST_DIR, file).replace(/\\/g, "/");
      const isNonIndexable = relFile === "embed/index.html" || relFile === "404.html";

      assert.ok(!slopRegex.test(content), `AI-slop or placeholder found in ${relFile}`);
      assert.ok(!content.includes("fonts.googleapis.com"), `External Google Fonts leak in ${relFile}`);
      assert.ok(!content.includes("fonts.gstatic.com"), `External Google Fonts leak in ${relFile}`);
      assert.ok(!content.includes("pour un artisan btp"), `Broken lowercase H1 found in ${relFile}`);
      assert.ok(!content.includes("chaudières RGE"), `Outdated 5.5% fossil boiler rule found in ${relFile}`);

      // Verify zero executable inline <script> blocks (except JSON-LD / application/json data blocks)
      const scriptTags = [...content.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
      for (const s of scriptTags) {
        const attrs = s[1];
        const body = s[2].trim();
        const isDataScript = /type="(?:application\/ld\+json|application\/json)"/i.test(attrs);
        const isExternal = /\bsrc="/i.test(attrs);
        assert.ok(
          isDataScript || isExternal || body.length === 0,
          `Inline executable <script> found in ${relFile} (incompatible with strict CSP script-src 'self')`
        );
      }

      // Validate every JSON-LD block parses cleanly
      const jsonLdMatches = [...content.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      for (const m of jsonLdMatches) {
        assert.doesNotThrow(() => JSON.parse(m[1]), `Invalid JSON-LD in ${relFile}`);
      }

      if (!isNonIndexable) {
        assert.ok(content.includes("<title>"), `Missing <title> in ${relFile}`);
        const rawTitleMatch = content.match(/<title>([^<]+)<\/title>/);
        if (rawTitleMatch) {
          const decodedTitle = rawTitleMatch[1]
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
          assert.ok(
            decodedTitle.length <= 60,
            `<title> exceeds 60 chars (${decodedTitle.length}) in ${relFile}: "${decodedTitle}"`
          );
        }
        assert.ok(content.includes('name="description"'), `Missing meta description in ${relFile}`);
        assert.ok(content.includes('property="og:image"'), `Missing og:image in ${relFile}`);
        assert.ok(content.includes("og-image.png"), `Missing og-image.png URL in ${relFile}`);
        assert.ok(content.includes('name="twitter:image"'), `Missing twitter:image in ${relFile}`);
        assert.ok(content.includes('name="twitter:card" content="summary_large_image"'), `Missing twitter summary_large_image in ${relFile}`);
        assert.ok(content.includes("13 décembre 2026"), `Missing last_verified date in ${relFile}`);

        const expectedCanonical =
          relFile === "index.html"
            ? `${SITE.url}/`
            : `${SITE.url}/${relFile.replace(/\/index\.html$/, "/")}`;
        const canMatch = content.match(/rel="canonical"\s+href="([^"]+)"/);
        assert.equal(canMatch?.[1], expectedCanonical, `Canonical mismatch in ${relFile}`);
        indexableCanonicals.add(expectedCanonical);
      } else {
        assert.ok(content.includes('content="noindex, follow"'), `${relFile} must be noindex`);
      }

      // On métier pages, D.111-7 transparency notice MUST appear BEFORE the first outbound commercial CTA
      if (relFile.startsWith("metier/")) {
        const discIdx = content.indexOf("Sélection non exhaustive de");
        const firstOutIdx = content.indexOf("data-out=");
        assert.ok(discIdx > 0 && firstOutIdx > 0 && discIdx < firstOutIdx, `D.111-7 notice must precede first CTA in ${relFile}`);
      }

      // Verify ALL internal page links use trailing-slash convention & resolve to existing files
      const validPartners = new Set(Object.keys(getAllAffiliateMeta().partners));
      const hrefMatches = [...content.matchAll(/href="(\/[^"#?]*)/g)];
      for (const m of hrefMatches) {
        const href = m[1];
        if (href.startsWith("/go/")) {
          const partnerSlug = href.slice(4);
          assert.ok(
            validPartners.has(partnerSlug),
            `Invalid outbound redirect partner "${href}" in ${relFile}`
          );
          continue;
        }
        if (
          href === "/" ||
          href.startsWith("/_astro/") ||
          href.startsWith("/donnees/") ||
          href === "/favicon.svg" ||
          href === "/feed.xml" ||
          href === "/llms.txt" ||
          href === "/llms-full.txt" ||
          href === "/sitemap.xml"
        ) {
          continue;
        }
        assert.ok(href.endsWith("/"), `Internal link missing trailing slash: "${href}" in ${relFile}`);
        const expectedHtml = path.join(DIST_DIR, href.replace(/^\//, ""), "index.html");
        assert.ok(
          fs.existsSync(expectedHtml),
          `Broken internal link "${href}" found in ${relFile}`
        );
      }
    }

    // Exact set equality between indexable canonicals and sitemap.xml URLs
    assert.equal(indexableCanonicals.size, sitemapUrls.size);
    for (const u of indexableCanonicals) {
      assert.ok(sitemapUrls.has(u), `Indexable page ${u} missing from sitemap.xml`);
    }
  });

  it("enforces Codex weekly bulletin invariants: same-week idempotency, tier add/remove detection, and strict fail on corrupt JSON", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fx-bulletin-test-"));
    try {
      const snapshotsFile = path.join(tmpDir, "weekly-snapshots.json");
      const bulletinsFile = path.join(tmpDir, "weeklyBulletins.json");
      const changedUrlsFile = path.join(tmpDir, "last-changed-urls.json");
      const baseOpts = { snapshotsFile, bulletinsFile, changedUrlsFile };

      const clonePlatforms = () => JSON.parse(JSON.stringify(PLATFORMS));

      // Week 50 baseline
      const week50 = new Date("2026-12-07T08:00:00Z");
      const p50 = clonePlatforms();
      runGenerator(week50, { ...baseOpts, platforms: p50 });

      // Week 51: simulate real price bump (100 -> 120 EUR) + new free tier added
      const week51 = new Date("2026-12-14T08:00:00Z");
      const p51 = clonePlatforms();
      const penny = p51.find((p: { id: string }) => p.id === "pennylane");
      penny.tiers[0].annualHt = 120;
      penny.tiers[0].annualTtc = 144;
      const axo = p51.find((p: { id: string }) => p.id === "axonaut");
      axo.tiers.push({ ...axo.tiers[0], id: "axonaut-free-test", name: "Free Test", annualHt: 0, annualTtc: 0 });

      const r1 = runGenerator(week51, { ...baseOpts, platforms: p51 });
      assert.equal(r1.hasRealDelta, true, "Week 51 price bump + added tier must trigger hasRealDelta=true");
      assert.equal(r1.priceChangesCount, 2, "Must detect both repriced tier AND newly added tier");
      const bytesAfterRun1 = fs.readFileSync(bulletinsFile, "utf-8");

      // Re-run identical Week 51 -> MUST remain byte-identical and preserve hasRealDelta=true!
      const r2 = runGenerator(week51, { ...baseOpts, platforms: p51 });
      assert.equal(r2.hasRealDelta, true, "Same-week re-run must preserve hasRealDelta=true");
      assert.equal(r2.priceChangesCount, 2, "Same-week re-run must preserve exact change count");
      assert.equal(r2.didChange, false, "Same-week re-run must report didChange=false");
      assert.equal(fs.readFileSync(bulletinsFile, "utf-8"), bytesAfterRun1, "Same-week re-run must be byte-identical");

      // Corrupt bulletins JSON -> MUST throw BEFORE overwriting anything!
      fs.writeFileSync(bulletinsFile, "{corrupt json", "utf-8");
      assert.throws(
        () => runGenerator(week51, { ...baseOpts, platforms: p51 }),
        "Generator must abort on corrupt JSON instead of wiping archive"
      );
      assert.equal(fs.readFileSync(bulletinsFile, "utf-8"), "{corrupt json", "Corrupt file must not be overwritten");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("enforces dynamic duel tie-breaking by real cost and live CTA label/class swapping across all 12 duels (96 combos)", () => {
    const duelSwitchJs = fs.readFileSync(path.join(DIST_DIR, "js", "duel-switch.js"), "utf-8");
    assert.ok(
      duelSwitchJs.includes("ctaA.textContent = snap.aCta") && duelSwitchJs.includes("ctaB.textContent = snap.bCta"),
      "duel-switch.js must update both CTA button labels dynamically"
    );

    const comparatifDir = path.join(DIST_DIR, "comparatif");
    const duelSlugs = fs.readdirSync(comparatifDir);
    assert.equal(duelSlugs.length, 12, "Expected 12 duel directories");

    for (const slug of duelSlugs) {
      const html = fs.readFileSync(path.join(comparatifDir, slug, "index.html"), "utf-8");
      const m = html.match(/<script id="duel-matrix-data" type="application\/json">([\s\S]*?)<\/script>/);
      assert.ok(m, `Missing #duel-matrix-data in /comparatif/${slug}/`);
      const matrix = JSON.parse(m[1]) as Record<string, {
        aCost: string;
        bCost: string;
        aCta: string;
        bCta: string;
        aEligible: boolean;
        bEligible: boolean;
        winner: "a" | "b" | null;
        winnerText: string;
      }>;
      assert.equal(Object.keys(matrix).length, 8, `Expected 8 combinations in /comparatif/${slug}/`);

      for (const [key, snap] of Object.entries(matrix)) {
        assert.ok(snap.aCta && snap.bCta, `Missing dynamic CTA text for ${slug} [${key}]`);
        if (snap.aEligible && snap.bEligible && snap.aCost !== snap.bCost) {
          assert.notEqual(
            snap.winner,
            null,
            `False Ex-aequo on ${slug} [${key}]: ${snap.aCost} vs ${snap.bCost}`
          );
          assert.ok(
            !snap.winnerText.includes("Ex-aequo"),
            `False Ex-aequo text on ${slug} [${key}]: ${snap.winnerText}`
          );
        }
      }

      if (slug === "qonto-vs-shine") {
        assert.equal(matrix["1-10:0"].winner, "a", "Qonto must win 1-10 sans banque");
        assert.equal(matrix["1-10:1"].winner, "b", "Shine (0 €) must beat Qonto (108 € HT) on 1-10 compte pro tie-break");
        assert.ok(matrix["1-10:1"].aCta.includes("108"), `Expected 108 in Qonto CTA, got: ${matrix["1-10:1"].aCta}`);
        assert.ok(matrix["1-10:1"].bCta.includes("0 €"), `Expected 0 € in Shine CTA, got: ${matrix["1-10:1"].bCta}`);
        assert.ok(!matrix["1-10:1"].winnerText.includes("Ex-aequo"), "qonto-vs-shine 1-10:1 must not say Ex-aequo");
        assert.equal(matrix["51-100:1"].winner, "a", "Qonto (108 € HT) must beat Shine (240 € HT) on 51-100 compte pro");
        assert.ok(matrix["51-100:1"].bCta.includes("240"), `Expected 240 in Shine CTA, got: ${matrix["51-100:1"].bCta}`);
      }
    }
  });
});
