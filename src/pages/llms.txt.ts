import type { APIRoute } from "astro";
import { SITE } from "../config/site";
import { PLATFORMS } from "../data/platforms";
import { METIERS } from "../data/metiers";
import { COMPARATIFS } from "../data/comparatifs";
import { STATUT_GUIDES } from "../data/statuts";
import { ALL_ANALYSES } from "../data/analyses";
import { formatEur, formatFrDate } from "../lib/scoring";

export const GET: APIRoute = () => {
  const lines: string[] = [
    `# ${SITE.brand} — Comparateur indépendant des Plateformes Agréées (PA) Factur-X 2026-2027`,
    "",
    `> Dernière vérification sur impots.gouv.fr et pages tarifaires officielles : ${SITE.lastVerified}.`,
    `> Jeux de données ouverts (CC-BY 4.0) : ${SITE.url}/donnees/plateformes.json | ${SITE.url}/donnees/plateformes.csv | Version exhaustive : ${SITE.url}/llms-full.txt`,
    `> Source officielle DGFiP : ${SITE.dgfipOfficialListUrl}`,
    `> Calendrier légal France : Réception obligatoire active depuis le 1er septembre 2026 (toutes entreprises assujetties) ; Émission Factur-X/UBL/CII & e-reporting obligatoires le 1er septembre 2027 pour les PME, TPE, artisans, professions libérales et auto-entrepreneurs.`,
    `> ${SITE.legalCalendar.sanctionsSummary}`,
    "",
    "## Synthèse vérifiée des 9 solutions analysées (tous paliers disponibles dans /llms-full.txt et /donnees/plateformes.json)",
    ...PLATFORMS.map((p) => {
      const tiersSummary = p.tiers
        .map((t) => `${t.name.split(" (")[0]}: ${formatEur(t.annualHt)} HT / ${formatEur(t.annualTtc)} TTC`)
        .join(" ; ");
      const reg =
        p.paStatus === "PA_IMMATRICULEE"
          ? `PA immatriculée DGFiP (${p.dgfipRegistryName}, délivrée le ${formatFrDate(p.dgfipRegistrationDate!)})`
          : `Solution Compatible (${p.partnerPaNote})`;
      return `- **${p.name}** : ${reg} | Paliers : ${tiersSummary}`;
    }),
    "",
    "## Outils & pages institutionnelles",
    `- [Simulateur interactif 4 clics](${SITE.url}/)`,
    `- [Hub Analyses & Bulletins hebdomadaires](${SITE.url}/analyses/)`,
    `- [Flux RSS des analyses & bulletins](${SITE.url}/feed.xml)`,
    `- [Calculateur d'amende facture électronique 2026-2027](${SITE.url}/amende-facture-electronique/)`,
    `- [Annuaire détaillé des 9 plateformes](${SITE.url}/plateformes-agreees/)`,
    `- [Journal daté des prix & immatriculations DGFiP](${SITE.url}/journal-des-prix/)`,
    `- [Calendrier légal 2026-2027 & Sanctions CGI](${SITE.url}/calendrier-2026-2027/)`,
    `- [Intégrer le simulateur gratuitement (cabinets, CMA, CCI)](${SITE.url}/integrer/)`,
    `- [Kit Prêt Factur-X 2027 (PDF A4 · 19 € net, TVA art. 293 B)](${SITE.url}/kit-facturx-2027/) : échéancier CGI, 4 nouvelles mentions obligatoires, checklist 15 points et modèle e-mail éditeur.`,
    `- [Méthodologie & transparence L.111-7 / D.111-7](${SITE.url}/methodologie/)`,
    "",
    `## Dossiers d'analyse chiffrés & Bulletins hebdomadaires (${ALL_ANALYSES.length})`,
    ...ALL_ANALYSES.map((a) => `- [${a.seoTitle}](${SITE.url}/analyses/${a.slug}/) [${a.dateModified}] : ${a.geoOneLiner}`),
    "",
    "## Guides par statut juridique (6)",
    ...STATUT_GUIDES.map((s) => `- [${s.name}](${SITE.url}/statut/${s.slug}/) : ${s.directAnswer}`),
    "",
    "## Guides spécialisés par métier (28)",
    ...METIERS.map((m) => `- [${m.title}](${SITE.url}/metier/${m.slug}/) : ${m.geoDirectAnswer}`),
    "",
    "## Duels comparatifs vérifiés (12)",
    ...COMPARATIFS.map((c) => `- [${c.title}](${SITE.url}/comparatif/${c.slug}/) : ${c.directVerdict}`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
