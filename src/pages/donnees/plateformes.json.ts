import type { APIRoute } from "astro";
import { SITE } from "../../config/site";
import { PLATFORMS } from "../../data/platforms";

export const GET: APIRoute = () => {
  const dataset = {
    schema_version: "1.0",
    license: "CC-BY-4.0",
    publisher: SITE.brand,
    source_url: `${SITE.url}/plateformes-agreees/`,
    dgfip_registry_url: SITE.dgfipOfficialListUrl,
    last_verified: SITE.lastVerified,
    vat_rate: SITE.vatRate,
    platforms_count: PLATFORMS.length,
    platforms: PLATFORMS.map((p) => ({
      id: p.id,
      name: p.name,
      pa_status: p.paStatus,
      pa_status_label: p.paStatusLabel,
      dgfip_registry_name: p.dgfipRegistryName,
      dgfip_registration_date: p.dgfipRegistrationDate,
      partner_pa_note: p.partnerPaNote,
      official_pricing_url: p.officialPricingUrl,
      last_verified: p.lastVerified,
      free_tier_available: p.freeTierAvailable,
      bank_account_available: p.bankAccountAvailable,
      urssaf_integration: p.urssafIntegration,
      chorus_pro_ready: p.chorusProReady,
      supported_statuses: p.supportedStatuses,
      tiers: p.tiers.map((t) => ({
        id: t.id,
        name: t.name,
        monthly_ht_annual_billing: t.monthlyHtAnnualBilling,
        annual_ht: t.annualHt,
        annual_ttc: t.annualTtc,
        published_ttc: Boolean(t.publishedTtc),
        includes_bank_account: t.includesBankAccount,
        includes_accountant_collab: t.includesAccountantCollab,
        supports_multi_user: t.supportsMultiUser,
        max_invoices_year: t.maxInvoicesYear ?? null,
        applicable_statuses: t.applicableStatuses,
      })),
    })),
  };

  return new Response(JSON.stringify(dataset, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
};
