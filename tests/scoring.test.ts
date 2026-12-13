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
} from "../src/lib/affiliates.ts";
import {
  simulateRecommendations,
  getLegalCalendarForStatus,
  scorePlatform,
} from "../src/lib/scoring.ts";
import { SITE, safeJsonSerialize } from "../src/config/site.ts";

describe("Data integrity, Phase-0 verification & affiliate config guardrails", () => {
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
    const tiimeLink = getPartnerLink("tiime", "unit-test");
    // Before tracking_url activation, links must be direct editorial links (zero misleading 'sponsored' claim)
    assert.equal(tiimeLink.isAffiliate, false);
    assert.equal(tiimeLink.rel, "noopener noreferrer");
    assert.ok(tiimeLink.href.includes("utm_source=barometre-facturx"));

    // Contradictory config MUST fail fast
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
    // Valid activated affiliate config passes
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

  it("covers >= 25 unique professions, 12 head-to-head duels, and 6 status guides with zero broken refs", () => {
    assert.ok(METIERS.length >= 25, `Expected >=25 metiers, got ${METIERS.length}`);
    const metierSlugs = new Set(METIERS.map((m) => m.slug));
    assert.equal(metierSlugs.size, METIERS.length, "Duplicate metier slug detected");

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

describe("Scoring engine (576 combinations) & 2026 legal calendar accuracy", () => {
  it("runs cleanly across all 576 simulator combinations with bounded scores and valid eligibility", () => {
    const statuses: LegalStatus[] = ["micro", "ei", "eurl_sasu", "sarl_sas", "liberal", "association"];
    const sectors: SectorId[] = ["btp", "it_freelance", "ecommerce", "sante_liberal", "agence_services", "commerce_resto", "immo_lmnp", "archi_inge"];
    const volumes: InvoiceVolume[] = ["1-10", "11-50", "50+"];
    let count = 0;

    for (const status of statuses) {
      for (const sector of sectors) {
        for (const volume of volumes) {
          for (const needsBank of [false, true]) {
            for (const hasAccountant of [false, true]) {
              const recs = simulateRecommendations({ status, sector, volume, needsBank, hasAccountant }, 9);
              assert.ok(recs.length >= 3, `Expected >= 3 recs for ${status}/${sector}/${volume}`);
              for (const r of recs) {
                assert.ok(r.score >= 0 && r.score <= 100, `Out-of-bounds score ${r.score}`);
                assert.ok(r.platform.supportedStatuses.includes(status));
                assert.ok(r.recommendedTier.applicableStatuses.includes(status));
              }
              count++;
            }
          }
        }
      }
    }
    assert.equal(count, 576);
  });

  it("never assigns Indy SCI/LMNP tier to EURL/SASU in immobilier sector (Codex regression)", () => {
    const indySasu = scorePlatform(PLATFORM_MAP["indy"], {
      status: "eurl_sasu",
      sector: "immo_lmnp",
      volume: "1-10",
      needsBank: true,
      hasAccountant: false,
    });
    assert.ok(indySasu);
    assert.notEqual(indySasu.recommendedTier.id, "indy-autonomie-lmnp");

    const indyEiLmnp = scorePlatform(PLATFORM_MAP["indy"], {
      status: "ei",
      sector: "immo_lmnp",
      volume: "1-10",
      needsBank: false,
      hasAccountant: false,
    });
    assert.ok(indyEiLmnp);
    assert.equal(indyEiLmnp.recommendedTier.id, "indy-autonomie-lmnp");
    assert.equal(indyEiLmnp.annualCostTtc, 345.6);
  });

  it("never ranks Qonto Free (no accountant collab) #1 when user asks for accountant collaboration (Codex regression)", () => {
    const recs = simulateRecommendations({
      status: "micro",
      sector: "ecommerce",
      volume: "1-10",
      needsBank: false,
      hasAccountant: true,
    }, 3);
    assert.equal(
      recs[0].recommendedTier.includesAccountantCollab,
      true,
      `Top #1 ${recs[0].platform.id}/${recs[0].recommendedTier.id} must support accountant collab`
    );
  });

  it("flags Pennylane 1 200 invoices/year cap explicitly on 50+/mo profiles (Codex regression)", () => {
    const penny = scorePlatform(PLATFORM_MAP["pennylane"], {
      status: "micro",
      sector: "btp",
      volume: "50+",
      needsBank: true,
      hasAccountant: true,
    });
    assert.ok(penny);
    assert.ok(penny.volumeCapNote?.includes("1"));
    assert.ok(penny.tradeoffs.some((t) => t.includes("1")));
  });

  it("excludes ineligible platforms for Association loi 1901 (Indy, Shine, Abby)", () => {
    const recs = simulateRecommendations({
      status: "association",
      sector: "agence_services",
      volume: "1-10",
      needsBank: false,
      hasAccountant: false,
    });
    const ids = recs.map((r) => r.platform.id);
    assert.ok(!ids.includes("indy"));
    assert.ok(!ids.includes("shine"));
    assert.ok(!ids.includes("abby"));
    assert.ok(ids.includes("tiime"));
    assert.ok(ids.includes("qonto"));
  });

  it("reflects updated 2026 Loi de finances sanctions (50 € / 500 €) in legal calendar", () => {
    assert.ok(SITE.legalCalendar.sanctionsSummary.includes("50 €"));
    assert.ok(SITE.legalCalendar.sanctionsSummary.includes("500 €"));
    assert.ok(SITE.legalCalendar.sanctionsSummary.includes("1788 D"));
    const microCal = getLegalCalendarForStatus("micro", "it_freelance");
    assert.ok(microCal.eReportingScope.includes("293 B"));
    assert.ok(microCal.sanctionSummary.includes("50 €"));
    const santeCal = getLegalCalendarForStatus("liberal", "sante_liberal");
    assert.ok(santeCal.eReportingScope.includes("261-4-1°"));
  });
});
