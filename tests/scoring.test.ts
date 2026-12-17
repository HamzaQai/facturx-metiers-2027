import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  PLATFORMS,
  PLATFORM_MAP,
  type InvoiceVolume,
  type LegalStatus,
  type SectorId,
} from "../src/data/platforms.ts";
import { METIERS } from "../src/data/metiers.ts";
import { COMPARATIFS } from "../src/data/comparatifs.ts";
import { STATUT_GUIDES } from "../src/data/statuts.ts";
import {
  getPartnerLink,
  getAllAffiliateMeta,
  validatePartnerConfig,
  appendAttributionToUrl,
  buildGoHref,
} from "../src/lib/affiliates.ts";
import {
  simulateRecommendations,
  getLegalCalendarForStatus,
  scorePlatform,
  estimatePenaltyExposure,
  normalizeVolume,
  buildVolumeCostCurve,
  buildTco3YearProjection,
  buildExecutiveMemoText,
  getTimelineProgress,
  getOfferMicroCopy,
} from "../src/lib/scoring.ts";
import { renderTco3YearSvg } from "../src/lib/charts.ts";
import { handlePartnerRedirect } from "../src/lib/go-redirect.js";
import fs from "node:fs";
import { SITE, getPenaltyScheduleForDate, safeJsonSerialize } from "../src/config/site.ts";
import { analyzeCurrentTool } from "../src/lib/migration.ts";

describe("Data integrity, Phase-0 verification & affiliate guardrails", () => {
  it("contains 9 verified platforms with valid DGFiP metadata and consistent HT/TTC math", () => {
    assert.equal(PLATFORMS.length, 9);
    const affMeta = getAllAffiliateMeta();

    for (const p of PLATFORMS) {
      assert.equal(p.lastVerified, "2026-12-13", `${p.id} must carry Phase 0 verification date`);
      assert.ok(p.officialPricingUrl.startsWith("https://"), `${p.id} officialPricingUrl invalid`);
      assert.ok(p.id in affMeta.partners, `${p.id} missing in config/affiliates.json`);

      if (p.paStatus === "PA_IMMATRICULEE") {
        assert.ok(p.dgfipRegistryName, `${p.id} PA must have DGFiP registry name`);
        assert.match(p.dgfipRegistrationDate ?? "", /^\d{4}-\d{2}-\d{2}$/, `${p.id} PA date invalid`);
      } else {
        assert.ok(p.partnerPaNote, `${p.id} Solution Compatible must document its partner PA`);
      }

      for (const tier of p.tiers) {
        if (!tier.publishedTtc) {
          const expectedTtc = Number((tier.annualHt * 1.2).toFixed(2));
          assert.ok(
            Math.abs(tier.annualTtc - expectedTtc) <= 0.05,
            `${p.id}/${tier.id}: annualTtc ${tier.annualTtc} != 1.2 * annualHt (${expectedTtc})`
          );
        }
        assert.ok(tier.annualTtc >= 0);
      }
    }
  });

  it("enforces strict lockstep between active_affiliate, tracking_url, rel, and trusted hosts", () => {
    const henrriLink = getPartnerLink("henrri", "unit-test");
    assert.equal(henrriLink.isAffiliate, false);
    assert.equal(henrriLink.rel, "noopener noreferrer");
    assert.ok(henrriLink.href.includes("utm_source=barometre-facturx"));

    const tiimeLink = getPartnerLink("tiime", "unit-test");
    assert.equal(tiimeLink.isAffiliate, true);
    assert.equal(tiimeLink.rel, "sponsored noopener noreferrer");
    assert.ok(tiimeLink.href.includes("affilae.com"));

    const baseEntry = getAllAffiliateMeta().partners.tiime;
    assert.throws(() =>
      validatePartnerConfig("tiime", { ...baseEntry, active_affiliate: true, tracking_url: null })
    );
    assert.throws(() =>
      validatePartnerConfig("tiime", {
        ...baseEntry,
        active_affiliate: false,
        tracking_url: "https://track.affilae.com/test" as unknown as null,
      })
    );
    assert.throws(() =>
      validatePartnerConfig("tiime", {
        ...baseEntry,
        active_affiliate: true,
        tracking_url: "https://evil.example.com/phish" as unknown as null,
      })
    );
    assert.doesNotThrow(() =>
      validatePartnerConfig("tiime", {
        ...baseEntry,
        active_affiliate: true,
        tracking_url: "https://track.affilae.com/tiime-demo" as unknown as null,
      })
    );
  });

  it("safely escapes </script> breakouts in JSON serialization", () => {
    const serialized = safeJsonSerialize({ danger: "</script><img src=x>" });
    assert.ok(!serialized.includes("</script>"));
    assert.ok(serialized.includes("\\u003c/script\\u003e"));
  });

  it("covers exactly 28 unique professions, 12 head-to-head duels, and 6 status guides with zero broken refs", () => {
    assert.equal(METIERS.length, 28, `Expected exactly 28 metiers, got ${METIERS.length}`);
    const metierSlugs = new Set(METIERS.map((m) => m.slug));
    assert.equal(metierSlugs.size, 28, "Duplicate metier slug detected");

    for (const m of METIERS) {
      assert.ok(m.geoDirectAnswer.length >= 120, `Thin GEO answer on ${m.slug}`);
      assert.ok(m.specificRules.length >= 3, `Too few specific rules on ${m.slug}`);
      for (const rel of m.relatedSlugs) {
        assert.ok(metierSlugs.has(rel), `Broken related slug ${rel} on ${m.slug}`);
      }
    }

    assert.equal(COMPARATIFS.length, 12);
    for (const c of COMPARATIFS) {
      assert.ok(PLATFORM_MAP[c.platformA], `Unknown platformA ${c.platformA}`);
      assert.ok(PLATFORM_MAP[c.platformB], `Unknown platformB ${c.platformB}`);
      assert.notEqual(c.platformA, c.platformB);
    }

    assert.equal(STATUT_GUIDES.length, 6);
  });
});

describe("Super Board V3 Scoring Invariants (1 536 combinations) & Dated CGI Legal Calendar", () => {
  it("enforces strict hard eligibility across all 1 536 combinations (zero ineligible recommendation)", () => {
    const statuses: LegalStatus[] = ["micro", "ei", "eurl_sasu", "sarl_sas", "liberal", "association"];
    const sectors: SectorId[] = ["btp", "it_freelance", "ecommerce", "sante_liberal", "agence_services", "commerce_resto", "immo_lmnp", "archi_inge"];
    const volumes: InvoiceVolume[] = ["1-10", "11-50", "51-100", "100+"];
    let count = 0;

    for (const status of statuses) {
      for (const sector of sectors) {
        for (const volume of volumes) {
          for (const needsBank of [false, true]) {
            for (const hasAccountant of [false, true]) {
              for (const recoversVat of [false, true]) {
                const recs = simulateRecommendations(
                  { status, sector, volume, needsBank, hasAccountant, recoversVat },
                  9
                );
                assert.ok(recs.length >= 1, `Expected >= 1 eligible rec for ${status}/${sector}/${volume}`);
                for (const r of recs) {
                  assert.ok(r.score >= 0 && r.score <= 100, `Out-of-bounds score ${r.score}`);
                  assert.ok(r.platform.supportedStatuses.includes(status));
                  assert.ok(r.recommendedTier.applicableStatuses.includes(status));
                  if (needsBank) {
                    assert.equal(
                      r.recommendedTier.includesBankAccount,
                      true,
                      `Bank required violated by ${r.platform.id}/${r.recommendedTier.id}`
                    );
                  }
                  if (hasAccountant) {
                    assert.equal(
                      r.recommendedTier.includesAccountantCollab,
                      true,
                      `Accountant collab violated by ${r.platform.id}/${r.recommendedTier.id} on ${status}/${sector}`
                    );
                  }
                  if (status === "association") {
                    assert.notEqual(
                      r.recommendedTier.id,
                      "pennylane-starter",
                      "Pennylane Starter must never be offered to an association"
                    );
                  }
                  const joinedTradeoffs = r.tradeoffs.join(" | ");
                  if (r.recommendedTier.id === "qonto-essential" || r.recommendedTier.id === "qonto-smart") {
                    assert.ok(
                      !joinedTradeoffs.includes("à partir du forfait Smart (19"),
                      `Tier-contradictory Qonto limit on ${r.recommendedTier.id}: ${joinedTradeoffs}`
                    );
                  }
                  if (r.recommendedTier.id === "tiime-smart" || r.recommendedTier.id === "tiime-business") {
                    assert.ok(
                      !joinedTradeoffs.includes("plan Initial (9,99"),
                      `Tier-contradictory Tiime limit on ${r.recommendedTier.id}: ${joinedTradeoffs}`
                    );
                  }
                  if (r.platform.id === "shine" && r.recommendedTier.id !== "shine-free") {
                    assert.ok(
                      !joinedTradeoffs.includes("forfait Free plafonne"),
                      `Tier-contradictory Shine limit on ${r.recommendedTier.id}: ${joinedTradeoffs}`
                    );
                  }
                  if (r.recommendedTier.id === "pennylane-basique") {
                    assert.ok(
                      joinedTradeoffs.includes("168") && joinedTradeoffs.includes("84"),
                      `Pennylane Basique must explicitly clarify 168 EUR Basique vs 84 EUR Starter solo: ${joinedTradeoffs}`
                    );
                  }
                }
                count++;
              }
            }
          }
        }
      }
    }
    assert.equal(count, 1536);
  });

  it("switches Pennylane to Sur devis (0 fixed-price pts) on 100+/mo (> 1 200/yr) while keeping fixed price on 51-100/mo", () => {
    const underCap = scorePlatform(PLATFORM_MAP["pennylane"], {
      status: "micro",
      sector: "ecommerce",
      volume: "51-100",
      needsBank: true,
      hasAccountant: true,
      recoversVat: false,
    });
    const overCap = scorePlatform(PLATFORM_MAP["pennylane"], {
      status: "micro",
      sector: "ecommerce",
      volume: "100+",
      needsBank: true,
      hasAccountant: true,
      recoversVat: false,
    });
    assert.ok(underCap && overCap);
    assert.equal(underCap.isCustomQuoteVolume, false);
    assert.ok(underCap.volumeCapNote?.includes("1\u202f200") || underCap.volumeCapNote?.includes("1 200"));
    assert.equal(overCap.isCustomQuoteVolume, true);
    assert.ok(overCap.volumeCapNote?.includes("Sur devis"));
    assert.ok(overCap.score < underCap.score, "Over-cap custom quote must lose fixed-price score points");
  });

  it("distinguishes HT (VAT recoverable) vs TTC (non-recoverable) in effective cost and Tiime Business threshold", () => {
    const tiime = PLATFORM_MAP["tiime"];
    const htRec = scorePlatform(tiime, {
      status: "sarl_sas",
      sector: "btp",
      volume: "11-50",
      needsBank: true,
      hasAccountant: true,
      recoversVat: true,
    });
    const ttcRec = scorePlatform(tiime, {
      status: "sarl_sas",
      sector: "btp",
      volume: "11-50",
      needsBank: true,
      hasAccountant: true,
      recoversVat: false,
    });
    assert.ok(htRec && ttcRec);
    assert.equal(htRec.effectiveAnnualCost, htRec.annualCostHt);
    assert.equal(ttcRec.effectiveAnnualCost, ttcRec.annualCostTtc);
    assert.notEqual(htRec.effectiveAnnualCost, ttcRec.effectiveAnnualCost);
  });

  it("keeps backward compatibility for legacy volume=50+ shared URLs", () => {
    assert.equal(normalizeVolume("50+"), "51-100");
    assert.equal(normalizeVolume("100+"), "100+");
    assert.equal(normalizeVolume("invalid"), null);
  });

  it("versions CGI sanctions accurately between 31/12/2026 (500 € e-reporting) and 01/01/2027 (250 € e-reporting)", () => {
    const s2026 = getPenaltyScheduleForDate(new Date("2026-12-31T12:00:00Z"));
    const s2027 = getPenaltyScheduleForDate(new Date("2027-01-01T12:00:00Z"));
    assert.equal(s2026.emissionPerInvoice, 50);
    assert.equal(s2026.eReportingPerTransmission, 500);
    assert.equal(s2027.emissionPerInvoice, 50);
    assert.equal(s2027.eReportingPerTransmission, 250);

    const cal2026 = getLegalCalendarForStatus("micro", "it_freelance", new Date("2026-12-31T12:00:00Z"));
    const cal2027 = getLegalCalendarForStatus("micro", "it_freelance", new Date("2027-01-01T12:00:00Z"));
    assert.ok(cal2026.sanctionSummary.includes("500 €"));
    assert.ok(cal2027.sanctionSummary.includes("250 €"));
    assert.ok(cal2026.eReportingScope.includes("UBL"));

    // Mixed association + santé must preserve art. 261-4-1° nuance
    const assoSante = getLegalCalendarForStatus("association", "sante_liberal");
    assert.ok(assoSante.eReportingScope.includes("261-4-1°"));

    // Penalty exposure estimator caps at 15 000 €
    const expHigh = estimatePenaltyExposure("100+");
    assert.equal(expHigh.maxEmissionPenaltyYear, 15000);
    const expLow = estimatePenaltyExposure("1-10");
    assert.equal(expLow.maxEmissionPenaltyYear, 3000);
  });

  it("computes deterministic 12-month volume cost curves (tier jumps & >1200 custom quote caps) and timeline progress", () => {
    const microCurve = buildVolumeCostCurve({
      status: "micro",
      sector: "btp",
      volume: "1-10",
      needsBank: false,
      hasAccountant: false,
      recoversVat: false,
    });
    assert.equal(microCurve.series.length, 3);
    assert.equal(microCurve.unitLabel, "TTC/an");
    const shineSeries = microCurve.series.find((s) => s.platformId === "shine");
    assert.ok(shineSeries, "Shine should appear in default Micro BTP top 3");
    assert.equal(shineSeries.hasTierJump, true, "Shine must exhibit real Free -> Start -> Plus tier jumps");
    assert.equal(shineSeries.points[0].effectiveAnnualCost, 0);
    assert.ok((shineSeries.points[1].effectiveAnnualCost ?? 0) > 100);
    assert.ok((shineSeries.points[2].effectiveAnnualCost ?? 0) > 200);

    const sarlCurve = buildVolumeCostCurve({
      status: "sarl_sas",
      sector: "ecommerce",
      volume: "51-100",
      needsBank: true,
      hasAccountant: true,
      recoversVat: true,
    });
    assert.equal(sarlCurve.unitLabel, "HT/an");
    const pennySeries = sarlCurve.series.find((s) => s.platformId === "pennylane");
    assert.ok(pennySeries, "Pennylane should appear in SARL E-commerce top 3");
    assert.equal(pennySeries.hasCustomQuoteCap, true, "Pennylane must flag >1200/yr custom quote on 100+");

    const progress = getTimelineProgress(new Date("2026-12-14T12:00:00Z"));
    assert.ok(progress.percentElapsed > 25 && progress.percentElapsed < 35);
    assert.ok(progress.daysUntil2027 > 250 && progress.daysUntil2027 < 270);
  });

  it("produces deterministic migration & PA compatibility verdicts for current user tools", () => {
    const sampleTop3 = simulateRecommendations(
      { status: "micro", sector: "btp", volume: "1-10", needsBank: false, hasAccountant: false, recoversVat: false },
      3
    );
    assert.equal(analyzeCurrentTool("none", sampleTop3, false), null);
    const excelV = analyzeCurrentTool("excel", sampleTop3, false);
    assert.equal(excelV?.tone, "danger");
    assert.ok(excelV?.detail.includes("1737 III"));

    const pennyV = analyzeCurrentTool("pennylane", sampleTop3, true);
    assert.equal(pennyV?.tone, "emerald");
    assert.ok(pennyV?.badge.includes("11/12/2025"));

    const freebeV = analyzeCurrentTool("freebe", sampleTop3, false);
    assert.equal(freebeV?.tone, "blue");
    assert.ok(freebeV?.detail.includes("SUPER PDP"));

    const sageV = analyzeCurrentTool("sage", sampleTop3, true);
    assert.equal(sageV?.tone, "blue");

    const otherV = analyzeCurrentTool("other_non_pa", sampleTop3, false);
    assert.equal(otherV?.tone, "amber");
  });

  it("propagates utm_content cleanly on active affiliates (Affilae lp=, Axonaut, Freebe Rewardful) and embeds", () => {
    // Abby is LIVE on Affilae: must keep lb.affilae.com, clean ASCII utm_source inside lp=, and inject utm_content
    const abbyHome = getPartnerLink("abby", "home-simulator", { status: "micro", sector: "btp" });
    assert.equal(abbyHome.isAffiliate, true);
    assert.equal(abbyHome.rel, "sponsored noopener noreferrer");
    assert.ok(abbyHome.goHref.startsWith("/go/abby?"));
    assert.ok(abbyHome.goHref.includes("p=home-simulator"));
    assert.ok(abbyHome.goHref.includes("s=micro"));
    assert.ok(abbyHome.goHref.includes("m=btp"));

    const abbyParsed = new URL(abbyHome.href);
    assert.equal(abbyParsed.hostname, "lb.affilae.com");
    const lpUrl = new URL(abbyParsed.searchParams.get("lp") ?? "");
    assert.equal(lpUrl.searchParams.get("utm_source"), "barometre-facturx");
    assert.equal(lpUrl.searchParams.get("utm_content"), "home-simulator");
    assert.ok(!abbyHome.href.includes("%C3%A8") && !abbyHome.href.includes("%E2%80%91"), "Non-ASCII utm_source leak in Abby lp=");

    // Embed ref must also propagate into active affiliate lp=
    const abbyEmbed = getPartnerLink("abby", "embed", { embedRef: "cabinet-dupont" });
    const abbyEmbedLp = new URL(new URL(abbyEmbed.href).searchParams.get("lp") ?? "");
    assert.equal(abbyEmbedLp.searchParams.get("utm_content"), "embed-cabinet-dupont");
    assert.ok(abbyEmbed.goHref.includes("ref=cabinet-dupont"));

    // Axonaut direct affiliate link & Freebe Rewardful (?via=...) preserve affiliate params + add utm_content
    const axoUrl = new URL(appendAttributionToUrl("https://axonaut.com/?a=12345", "metier-artisan-btp", true));
    assert.equal(axoUrl.searchParams.get("a"), "12345");
    assert.equal(axoUrl.searchParams.get("utm_content"), "metier-artisan-btp");

    const freebeUrl = new URL(appendAttributionToUrl("https://www.freebe.me/?via=barometre", "duel-abby-vs-freebe", true));
    assert.equal(freebeUrl.searchParams.get("via"), "barometre");
    assert.equal(freebeUrl.searchParams.get("utm_content"), "duel-abby-vs-freebe");

    assert.equal(buildGoHref("qonto", "home-simulator", { status: "sarl_sas", sector: "btp" }), "/go/qonto?p=home-simulator&s=sarl_sas&m=btp");
  });

  it("serves allowlisted 302 redirects and 0-PII CLICK_METRICS from Cloudflare Function /go/[partner]", async () => {
    // Regression guard: Cloudflare Pages uses wrangler 3.x (esbuild) which rejects ES2025 `with { type: "json" }`
    const fnSource = fs.readFileSync("functions/go/[partner].js", "utf-8");
    assert.ok(!fnSource.includes("with {"), "functions/go/[partner].js must stay compatible with Cloudflare Pages wrangler 3.x");

    const affData = getAllAffiliateMeta();
    const recorded: unknown[] = [];
    const mockEnv = {
      CLICK_METRICS: {
        writeDataPoint: (dp: unknown) => recorded.push(dp),
      },
    };

    const resAbby = handlePartnerRedirect(
      {
        params: { partner: "abby" },
        request: new Request("https://barometre-facturx.com/go/abby?p=home-simulator&s=micro&m=btp"),
        env: mockEnv,
      },
      affData
    );
    assert.equal(resAbby.status, 302);
    const loc = resAbby.headers.get("Location") ?? "";
    assert.ok(loc.startsWith("https://lb.affilae.com/r/"));
    const locLp = new URL(new URL(loc).searchParams.get("lp") ?? "");
    assert.equal(locLp.searchParams.get("utm_source"), "barometre-facturx");
    assert.equal(locLp.searchParams.get("utm_content"), "home-simulator");
    assert.equal(resAbby.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.equal(recorded.length, 1);
    assert.deepEqual(recorded[0], {
      blobs: ["abby", "home-simulator", "micro", "btp", "direct", "affiliate"],
      doubles: [1],
      indexes: ["abby"],
    });

    // Embed ref override on active affiliate
    const resEmbed = handlePartnerRedirect(
      {
        params: { partner: "abby" },
        request: new Request("https://barometre-facturx.com/go/abby?p=embed&s=micro&m=it_freelance&ref=cma-92"),
        env: mockEnv,
      },
      affData
    );
    assert.equal(resEmbed.status, 302);
    const embedLp = new URL(new URL(resEmbed.headers.get("Location") ?? "").searchParams.get("lp") ?? "");
    assert.equal(embedLp.searchParams.get("utm_content"), "embed-cma-92");

    // Unknown partner blocked with 404 (zero open redirect)
    const res404 = handlePartnerRedirect(
      {
        params: { partner: "evil-site" },
        request: new Request("https://barometre-facturx.com/go/evil-site?p=test"),
        env: mockEnv,
      },
      affData
    );
    assert.equal(res404.status, 404);
  });

  it("generates tailored high-conversion micro-copy for Abby and Axonaut without biasing ranking", () => {
    const abbyRec = scorePlatform(PLATFORM_MAP["abby"], {
      status: "micro",
      sector: "btp",
      volume: "1-10",
      needsBank: false,
      hasAccountant: false,
      recoversVat: false,
    });
    assert.ok(abbyRec);
    const abbyCopy = getOfferMicroCopy(abbyRec, false, true, "micro");
    assert.ok(abbyCopy.ctaDesktop.includes("Ouvrir Abby gratuit (0 € · URSSAF)"));
    assert.ok(abbyCopy.frictionReducer.toLowerCase().includes("sans cb"));

    const abbySarlCopy = getOfferMicroCopy(abbyRec, true, true, "sarl_sas");
    assert.ok(abbySarlCopy.ctaDesktop.includes("Ouvrir Abby gratuit (0 € · PA)"));
    assert.ok(!abbySarlCopy.ctaDesktop.includes("URSSAF"));

    const axoRec = scorePlatform(PLATFORM_MAP["axonaut"], {
      status: "sarl_sas",
      sector: "btp",
      volume: "11-50",
      needsBank: false,
      hasAccountant: true,
      recoversVat: true,
    });
    assert.ok(axoRec);
    const axoCopy = getOfferMicroCopy(axoRec, true, false);
    assert.ok(axoCopy.ctaDesktop.includes("Essai gratuit 15j Axonaut"));
    assert.ok(axoCopy.consolidationBadge?.includes("CRM + Devis + Facturation + PA"));
    assert.ok(axoCopy.frictionReducer.includes("15 jours"));

    // Qonto LIVE Affilae af=3725 non-regression & tier-accurate high-trust micro-copy
    const qontoLink = getPartnerLink("qonto", "home-simulator", { status: "sarl_sas", sector: "ecommerce" });
    assert.equal(qontoLink.isAffiliate, true);
    assert.equal(qontoLink.rel, "sponsored noopener noreferrer");
    assert.ok(qontoLink.href.includes("af=3725"), "Qonto Affilae af=3725 must stay intact");
    assert.ok(qontoLink.goHref.startsWith("/go/qonto?"));

    const qontoSmartRec = scorePlatform(PLATFORM_MAP["qonto"], {
      status: "eurl_sasu",
      sector: "it_freelance",
      volume: "11-50",
      needsBank: true,
      hasAccountant: true,
      recoversVat: true,
    });
    assert.ok(qontoSmartRec);
    const qontoSmartCopy = getOfferMicroCopy(qontoSmartRec, true, true, "eurl_sasu");
    assert.ok(qontoSmartCopy.ctaDesktop.includes("30j offerts"));
    assert.ok(qontoSmartCopy.frictionReducer.includes("accès comptable"));
  });

  it("computes verified 3-year TCO projections (exact cent parity HT/TTC, zero price guarantee claim) and CEO/Accountant brief", () => {
    // Claude P0-2 decisive check: zero "garanti" pricing promise in scoring.ts
    const scoringSrc = fs.readFileSync("src/lib/scoring.ts", "utf-8");
    assert.ok(!/garanti/i.test(scoringSrc), "src/lib/scoring.ts must not promise third-party price guarantees");

    const microInput = {
      status: "micro" as LegalStatus,
      sector: "btp" as SectorId,
      volume: "1-10" as InvoiceVolume,
      needsBank: false,
      hasAccountant: false,
      recoversVat: false,
    };
    // Default mode MUST be "stable" (Périmètre constant)
    const tcoDefault = buildTco3YearProjection(microInput);
    assert.equal(tcoDefault.mode, "stable");
    assert.equal(tcoDefault.rows.length, 3);
    assert.equal(tcoDefault.rows[0].total3Years, 0);
    assert.equal(tcoDefault.rows[1].total3Years, 0);
    assert.equal(tcoDefault.rows[2].total3Years, 0);

    // Evolution mode exposes documented Shine Free -> Start step-up while keeping Indy Essentiel at 0 EUR
    const tcoEvo = buildTco3YearProjection(microInput, undefined, "evolution");
    const shineEvo = tcoEvo.rows.find((r) => r.platformId === "shine");
    const indyEvo = tcoEvo.rows.find((r) => r.platformId === "indy");
    assert.ok(shineEvo && shineEvo.year1Cost === 0 && shineEvo.year2Cost === 129.6 && shineEvo.total3Years === 259.2);
    assert.ok(indyEvo && indyEvo.total3Years === 0 && indyEvo.deltaTag === "0 € à tarif public constant");

    // Codex + Claude P0-1 decisive test: Axonaut 36-month commitment applies 58.20 EUR HT/mo across ALL 3 years
    // AND exact cent equality: total3Years + monthlyNoCommit3YearExtra === 36 * monthlyNoCommit in BOTH HT & TTC!
    for (const recoversVat of [true, false]) {
      const sarlInput = {
        status: "sarl_sas" as LegalStatus,
        sector: "btp" as SectorId,
        volume: "11-50" as InvoiceVolume,
        needsBank: false,
        hasAccountant: true,
        recoversVat,
      };
      const axoRec = scorePlatform(PLATFORM_MAP["axonaut"], sarlInput);
      assert.ok(axoRec);
      const vatMult = recoversVat ? 1 : 1.2;
      const expected36mNoCommit = Math.round(97 * 36 * vatMult * 100) / 100; // 3492.00 HT / 4190.40 TTC

      const axoStable = buildTco3YearProjection(sarlInput, [axoRec], "stable").rows[0];
      assert.equal(axoStable.year1Cost, Math.round(931.2 * vatMult * 100) / 100);
      assert.equal(axoStable.total3Years, Math.round(931.2 * 3 * vatMult * 100) / 100);
      assert.equal(
        Math.round((axoStable.total3Years + (axoStable.monthlyNoCommit3YearExtra ?? 0)) * 100) / 100,
        expected36mNoCommit
      );

      const axoEvo = buildTco3YearProjection(sarlInput, [axoRec], "evolution").rows[0];
      const expected3yAnnual = Math.round(58.2 * 12 * vatMult * 100) / 100;
      const expected3yTotal = Math.round(expected3yAnnual * 3 * 100) / 100; // 2095.20 HT / 2514.24 TTC
      assert.equal(axoEvo.year1Cost, expected3yAnnual);
      assert.equal(axoEvo.year2Cost, expected3yAnnual);
      assert.equal(axoEvo.year3Cost, expected3yAnnual);
      assert.equal(axoEvo.total3Years, expected3yTotal);
      assert.equal(
        Math.round((axoEvo.total3Years + (axoEvo.monthlyNoCommit3YearExtra ?? 0)) * 100) / 100,
        expected36mNoCommit
      );
      assert.ok(axoEvo.consolidationTags.includes("CRM + Devis + Projets"));
    }

    // TCO SVG renders cleanly without script leaks
    const svg = renderTco3YearSvg(tcoEvo);
    assert.ok(svg.startsWith("<svg") && svg.includes("An 1") && svg.includes("An 3"));
    assert.ok(!svg.includes("<script"));

    // Codex P1 decisive test: exact parity between screen TCO mode and copied executive brief in BOTH stable & evolution modes
    const top3 = simulateRecommendations(microInput, 3);
    const memoStable = buildExecutiveMemoText(
      microInput,
      top3,
      "https://barometre-facturx.com/#statut=micro&metier=btp",
      "Excel (Migration)",
      "stable",
      "13 décembre 2026"
    );
    assert.ok(memoStable.includes("Tarifs publics relevés le 13 décembre 2026"));
    assert.ok(memoStable.includes("périmètre constant"));
    assert.ok(memoStable.includes(`TCO 3 ans : 0\u00a0€ TTC`) || memoStable.includes("TCO 3 ans : 0 € TTC"));
    assert.ok(!memoStable.includes("259,20"), "Stable memo must NOT leak evolution mode figures");
    assert.ok(memoStable.includes("SIREN 943 851 030"));

    const memoEvo = buildExecutiveMemoText(
      microInput,
      top3,
      "https://barometre-facturx.com/#statut=micro&metier=btp&tco=evolution",
      null,
      "evolution",
      "13 décembre 2026"
    );
    assert.ok(memoEvo.includes("259,20") && memoEvo.includes("TTC"), "Evolution memo must match evolution screen figures to the cent");
    assert.ok(memoEvo.includes("&tco=evolution"));
  });
});
