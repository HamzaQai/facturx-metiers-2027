import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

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

describe("Static build output audit (dist/)", () => {
  it("generates >= 50 static HTML pages plus sitemap.xml, llms.txt, robots.txt, and _headers", () => {
    assert.ok(fs.existsSync(DIST_DIR), "dist/ folder missing — run npm run build first");
    const htmlFiles = walkHtml(DIST_DIR);
    assert.ok(htmlFiles.length >= 50, `Expected >= 50 static HTML pages, got ${htmlFiles.length}`);

    for (const requiredFile of ["sitemap.xml", "llms.txt", "robots.txt", "_headers", "favicon.svg"]) {
      assert.ok(
        fs.existsSync(path.join(DIST_DIR, requiredFile)),
        `Required deployment/SEO file missing: dist/${requiredFile}`
      );
    }
  });

  it("enforces zero Google Fonts leaks, zero AI-slop, valid JSON-LD, updated 2026 sanctions, and zero broken links", () => {
    const htmlFiles = walkHtml(DIST_DIR);
    const slopRegex = /Lorem ipsum|Acme Corp|John Doe|[🚀⚡🔥💡🎯]/u;

    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, "utf-8");
      const relFile = path.relative(DIST_DIR, file);

      assert.ok(!slopRegex.test(content), `AI-slop or placeholder found in ${relFile}`);
      assert.ok(!content.includes("fonts.googleapis.com"), `External Google Fonts leak in ${relFile}`);
      assert.ok(!content.includes("fonts.gstatic.com"), `External Google Fonts leak in ${relFile}`);
      assert.ok(!content.includes("pour un artisan btp"), `Broken lowercase H1 found in ${relFile}`);
      assert.ok(!content.includes("250 € par transmission"), `Outdated 2024 sanction (250 €) found in ${relFile}`);

      assert.ok(content.includes("<title>"), `Missing <title> in ${relFile}`);
      assert.ok(content.includes('name="description"'), `Missing meta description in ${relFile}`);
      assert.ok(content.includes("13 décembre 2026"), `Missing last_verified date in ${relFile}`);

      const jsonLdMatches = [...content.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      for (const m of jsonLdMatches) {
        assert.doesNotThrow(() => JSON.parse(m[1]), `Invalid JSON-LD in ${relFile}`);
      }

      const hrefMatches = [...content.matchAll(/href="(\/[^"#?]*)/g)];
      for (const m of hrefMatches) {
        const href = m[1];
        if (href === "/" || href.startsWith("/_astro/") || href === "/favicon.svg" || href === "/llms.txt" || href === "/sitemap.xml") {
          continue;
        }
        const cleaned = href.replace(/\/$/, "");
        const expectedHtml = path.join(DIST_DIR, cleaned, "index.html");
        assert.ok(
          fs.existsSync(expectedHtml),
          `Broken internal link "${href}" found in ${relFile} (expected ${expectedHtml})`
        );
      }
    }
  });

  it("includes all 51 URLs inside dist/sitemap.xml and structured summaries in dist/llms.txt", () => {
    const sitemap = fs.readFileSync(path.join(DIST_DIR, "sitemap.xml"), "utf-8");
    const locCount = (sitemap.match(/<loc>/g) ?? []).length;
    assert.equal(locCount, 51, `Expected 51 URLs in sitemap.xml, got ${locCount}`);

    const llms = fs.readFileSync(path.join(DIST_DIR, "llms.txt"), "utf-8");
    assert.ok(llms.includes("Tiime") && llms.includes("Pennylane") && llms.includes("21/05/2026"));
    assert.ok(llms.includes("/metier/artisan-btp/"));
    assert.ok(llms.includes("/metier/kine-sante/"));
    assert.ok(llms.includes("/metier/lmnp-sci/"));
  });
});
