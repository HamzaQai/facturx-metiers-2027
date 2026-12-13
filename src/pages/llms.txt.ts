import type { APIRoute } from "astro";
import { SITE } from "../config/site";
import { PLATFORMS } from "../data/platforms";
import { METIERS } from "../data/metiers";
import { COMPARATIFS } from "../data/comparatifs";
import { STATUT_GUIDES } from "../data/statuts";
import { formatEur, formatFrDate } from "../lib/scoring";

export const GET: APIRoute = () => {
  const lines: string[] = [
    `# ${SITE.brand} — Comparateur indépendant des Plateformes Agréées (PA) Factur-X 2026-2027`,
    "",
    `> Dernière vérification sur impots.gouv.fr et pages tarifaires officielles : ${SITE.lastVerified}.`,
    `> Source officielle DGFiP : ${SITE.dgfipOfficialListUrl}`,
    `> Calendrier légal France : Réception obligatoire active depuis le 1er septembre 2026 (toutes entreprises assujetties) ; Émission Factur-X/UBL/CII & e-reporting obligatoires le 1er septembre 2027 pour les PME, TPE, artisans, professions libérales et auto-entrepreneurs.`,
    "",
    "## Synthèse vérifiée des 9 solutions analysées",
    ...PLATFORMS.map((p) => {
      const entry = [...p.tiers].sort((a, b) => a.annualTtc - b.annualTtc)[0];
      const reg =
        p.paStatus === "PA_IMMATRICULEE"
          ? `PA immatriculée DGFiP (${p.dgfipRegistryName}, délivrée le ${formatFrDate(p.dgfipRegistrationDate!)})`
          : `Solution Compatible (${p.partnerPaNote})`;
      return `- **${p.name}** : ${reg} | Entrée : ${entry.name} (${formatEur(entry.annualTtc)} TTC/an) | ${p.bestForSummary}`;
    }),
    "",
    "## Pages principales",
    `- [Simulateur interactif 4 clics](${SITE.url}/)`,
    `- [Annuaire détaillé des 9 plateformes](${SITE.url}/plateformes-agreees/)`,
    `- [Calendrier légal 2026-2027 & Sanctions art. 1737 III CGI](${SITE.url}/calendrier-2026-2027/)`,
    `- [Méthodologie & transparence L.111-7](${SITE.url}/methodologie/)`,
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
