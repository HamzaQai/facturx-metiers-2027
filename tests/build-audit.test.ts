import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { METIERS } from "../src/data/metiers.ts";
import { SITE } from "../src/config/site.ts";
import { getAllAffiliateMeta } from "../src/lib/affiliates.ts";

const DIST_DIR = path.resolve("dist");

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
  it("generates all 55 HTML pages plus open datasets (JSON/CSV), llms-full.txt, sitemap.xml, and strict CSP _headers", () => {
    assert.ok(fs.existsSync(DIST_DIR), "dist/ folder missing — run npm run build first");
    const htmlFiles = walkHtml(DIST_DIR);
    assert.equal(htmlFiles.length, 55, `Expected 55 static HTML pages (51 + amendes + journal + embed + integrer), got ${htmlFiles.length}`);

    for (const requiredFile of [
      "sitemap.xml",
      "llms.txt",
      "llms-full.txt",
      "robots.txt",
      "_headers",
      "favicon.svg",
      "og-image.png",
      path.join("js", "theme-init.js"),
      path.join("donnees", "plateformes.json"),
      path.join("donnees", "plateformes.csv"),
    ]) {
      assert.ok(
        fs.existsSync(path.join(DIST_DIR, requiredFile)),
        `Required deployment/GEO file missing: dist/${requiredFile}`
      );
    }

    const ogStat = fs.statSync(path.join(DIST_DIR, "og-image.png"));
    assert.ok(ogStat.size > 20000, `og-image.png looks too small (${ogStat.size} bytes)`);

    // Strict CSP: zero unsafe-inline in script-src; embed explicitly opens frame-ancestors *
    const headersTxt = fs.readFileSync(path.join(DIST_DIR, "_headers"), "utf-8");
    assert.ok(!headersTxt.includes("script-src 'self' 'unsafe-inline'"), "CSP must not allow unsafe-inline scripts");
    assert.ok(headersTxt.includes("script-src 'self';"), "CSP must enforce script-src 'self'");
    assert.ok(headersTxt.includes("/embed") && headersTxt.includes("frame-ancestors *"), "/embed must allow iframe embedding");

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
    // 55 HTML pages minus 1 noindex /embed/ = 54 indexable URLs
    assert.equal(sitemapUrls.size, 54, `Expected 54 URLs in sitemap.xml, got ${sitemapUrls.size}`);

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
      const isEmbed = relFile === "embed/index.html";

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

      if (!isEmbed) {
        assert.ok(content.includes("<title>"), `Missing <title> in ${relFile}`);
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
        assert.ok(content.includes('content="noindex, follow"'), "/embed/ must be noindex");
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
});
