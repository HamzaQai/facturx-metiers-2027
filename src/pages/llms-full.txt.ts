import type { APIRoute } from "astro";
import { SITE } from "../config/site";
import { PLATFORMS } from "../data/platforms";
import { METIERS } from "../data/metiers";
import { COMPARATIFS } from "../data/comparatifs";
import { STATUT_GUIDES } from "../data/statuts";
import { PRICE_LOG } from "../data/priceLog";
import { ALL_ANALYSES } from "../data/analyses";
import { formatEur, formatFrDate } from "../lib/scoring";

export const GET: APIRoute = () => {
  const lines: string[] = [
    `# ${SITE.brand} — Index Complet (llms-full.txt)`,
    "",
    `> Données ouvertes sous licence CC-BY 4.0 · Dernière vérification : ${SITE.lastVerified}`,
    `> Jeux de données ouverts : ${SITE.url}/donnees/plateformes.json | ${SITE.url}/donnees/plateformes.csv`,
    `> Journal daté des prix & immatriculations : ${SITE.url}/journal-des-prix/`,
    `> Kit Prêt Factur-X 2027 (PDF A4 · 19 € net, TVA art. 293 B du CGI) : ${SITE.url}/kit-facturx-2027/`,
    `> Source officielle DGFiP : ${SITE.dgfipOfficialListUrl}`,
    `> Barèmes sanctions : ${SITE.legalCalendar.sanctionsSummary}`,
    "",
    "## Détail complet des 9 solutions et de leurs 32 paliers tarifaires vérifiés",
  ];

  for (const p of PLATFORMS) {
    const reg =
      p.paStatus === "PA_IMMATRICULEE"
        ? `PA immatriculée DGFiP (registre: ${p.dgfipRegistryName}, délivrée le ${formatFrDate(p.dgfipRegistrationDate!)})`
        : `Solution Compatible (${p.partnerPaNote})`;
    lines.push("", `### ${p.name} — ${reg}`);
    lines.push(`- URL tarifs officiels : ${p.officialPricingUrl}`);
    lines.push(`- Statuts éligibles : ${p.supportedStatuses.join(", ")}`);
    for (const t of p.tiers) {
      const cap = t.maxInvoicesYear ? ` · plafond ${t.maxInvoicesYear} fact./an` : "";
      lines.push(
        `  - **${t.name}** : ${formatEur(t.annualHt)} HT/an (${formatEur(t.annualTtc)} TTC/an) · banque=${t.includesBankAccount ? "oui" : "non"} · accès_comptable=${t.includesAccountantCollab ? "oui" : "non"}${cap}`
      );
    }
  }

  lines.push("", "## Journal des vérifications & tarifs");
  for (const e of PRICE_LOG) {
    lines.push(`- ${e.date} | ${e.platformName} (${e.tierName}) : ${e.note}`);
  }

  lines.push("", `## Dossiers d'analyse & Bulletins hebdomadaires (${ALL_ANALYSES.length})`);
  for (const a of ALL_ANALYSES) {
    lines.push(`- [${a.seoTitle}](${SITE.url}/analyses/${a.slug}/) (MAJ ${a.dateModified}) : ${a.keyVerdict}`);
  }

  lines.push("", "## Guides par statut juridique (6)");
  for (const s of STATUT_GUIDES) {
    lines.push(`- [${s.name}](${SITE.url}/statut/${s.slug}/) : ${s.directAnswer}`);
  }

  lines.push("", "## Guides par métier (28)");
  for (const m of METIERS) {
    lines.push(`- [${m.title}](${SITE.url}/metier/${m.slug}/) : ${m.geoDirectAnswer}`);
  }

  lines.push("", "## Duels comparatifs (12)");
  for (const c of COMPARATIFS) {
    lines.push(`- [${c.title}](${SITE.url}/comparatif/${c.slug}/) : ${c.directVerdict}`);
  }

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
