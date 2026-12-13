import type { APIRoute } from "astro";
import { PLATFORMS } from "../../data/platforms";

function csvCell(val: string | number | boolean | null | undefined): string {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (/[",\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const GET: APIRoute = () => {
  const header = [
    "platform_id",
    "platform_name",
    "pa_status",
    "dgfip_registry_name",
    "dgfip_registration_date",
    "tier_id",
    "tier_name",
    "monthly_ht_annual_billing_eur",
    "annual_ht_eur",
    "annual_ttc_eur",
    "includes_bank_account",
    "includes_accountant_collab",
    "supports_multi_user",
    "max_invoices_year",
    "applicable_statuses",
    "official_pricing_url",
    "last_verified",
  ];

  const rows: string[] = [header.join(",")];
  for (const p of PLATFORMS) {
    for (const t of p.tiers) {
      rows.push(
        [
          p.id,
          p.name,
          p.paStatus,
          p.dgfipRegistryName ?? "",
          p.dgfipRegistrationDate ?? "",
          t.id,
          t.name,
          t.monthlyHtAnnualBilling,
          t.annualHt,
          t.annualTtc,
          t.includesBankAccount,
          t.includesAccountantCollab,
          t.supportsMultiUser,
          t.maxInvoicesYear ?? "",
          t.applicableStatuses.join("|"),
          p.officialPricingUrl,
          p.lastVerified,
        ]
          .map(csvCell)
          .join(",")
      );
    }
  }

  return new Response(rows.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
};
