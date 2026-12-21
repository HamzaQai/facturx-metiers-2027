import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import affiliatesData from "../config/affiliates.json" with { type: "json" };
import { handlePartnerRedirect, isBotOrQaRequest } from "../src/lib/go-redirect.js";

describe("Anti-Bot & QA Click Bypass + _routes.json guard (/go/*)", () => {
  it("bypasses Affilae tracking URL and CLICK_METRICS writes for bots, HeadlessChrome, HEAD, and ?qa=1", () => {
    for (const partner of ["qonto", "abby", "tiime", "indy", "shine"]) {
      let writes = 0;
      const env = {
        CLICK_METRICS: {
          writeDataPoint: () => {
            writes++;
          },
        },
      };

      const humanResp = handlePartnerRedirect(
        {
          params: { partner },
          request: new Request(`https://barometre-facturx.com/go/${partner}?p=simulator`, {
            headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0" },
          }),
          env,
        },
        affiliatesData
      );
      assert.equal(humanResp.status, 302);
      assert.equal(humanResp.headers.get("X-Click-Filtered"), null);
      const loc = humanResp.headers.get("Location") || "";
      assert.ok(
        loc.includes("affilae.com") || loc.includes("ae="),
        `${partner} human click must use verified Affilae/ae tracking (${loc})`
      );
      assert.equal(writes, 1);

      for (const req of [
        new Request(`https://barometre-facturx.com/go/${partner}?p=simulator&qa=1`, {
          headers: { "User-Agent": "Mozilla/5.0 Chrome/131.0" },
        }),
        new Request(`https://barometre-facturx.com/go/${partner}?p=simulator`, {
          headers: { "User-Agent": "Mozilla/5.0 HeadlessChrome/131.0" },
        }),
        new Request(`https://barometre-facturx.com/go/${partner}?p=simulator`, {
          headers: { "User-Agent": "Playwright/1.49" },
        }),
        new Request(`https://barometre-facturx.com/go/${partner}?p=simulator`, {
          method: "HEAD",
          headers: { "User-Agent": "Mozilla/5.0 Chrome/131.0" },
        }),
      ]) {
        const filteredResp = handlePartnerRedirect({ params: { partner }, request: req, env }, affiliatesData);
        assert.equal(filteredResp.status, 302);
        assert.equal(filteredResp.headers.get("X-Click-Filtered"), "bot-or-qa");
        assert.ok(!filteredResp.headers.get("Location")?.includes("affilae.com"), `${partner} filtered click must not hit Affilae`);
      }
      assert.equal(writes, 1, "Bot/QA requests must never write to CLICK_METRICS");
    }
  });

  it("exports onRequestHead in functions/go/[partner].js and enforces _routes.json + Disallow: /go/", () => {
    const fnSrc = fs.readFileSync(path.resolve("functions/go/[partner].js"), "utf-8");
    assert.ok(fnSrc.includes("export const onRequestHead = onRequestGet"));

    const routes = JSON.parse(fs.readFileSync(path.resolve("public/_routes.json"), "utf-8"));
    assert.deepEqual(routes.include, ["/*"]);
    assert.ok(routes.exclude.includes("/_astro/*"));
    assert.ok(!routes.exclude.includes("/go/*"));

    const robots = fs.readFileSync(path.resolve("public/robots.txt"), "utf-8");
    assert.ok(robots.includes("Disallow: /go/"));
    assert.equal(isBotOrQaRequest(new Request("https://barometre-facturx.com/go/abby"), new URL("https://barometre-facturx.com/go/abby")), false);
  });
});
