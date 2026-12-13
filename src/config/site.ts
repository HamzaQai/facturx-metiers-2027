export const SITE = {
  brand: "Baromètre Factur-X",
  tagline: "Comparateur indépendant des Plateformes Agréées (PA) par métier — Réforme 2026-2027",
  // Remplacer par le domaine .fr définitif après achat en Phase 3 (ex. barometre-facturx.fr — vérifié disponible AFNIC)
  url: "https://barometre-facturx.fr",
  locale: "fr-FR",
  lastVerified: "2026-12-13",
  lastVerifiedHuman: "13 décembre 2026",
  updateFrequency: "Mensuelle (et à chaque mise à jour officielle de la liste DGFiP ou des grilles éditeurs)",
  dgfipOfficialListUrl: "https://www.impots.gouv.fr/je-consulte-la-liste-des-plateformes-agreees",
  legalCalendar: {
    receptionAndLargeEmitDate: "2026-09-01",
    pmeTpeMicroEmitDate: "2027-09-01",
    lawRef: "Loi de finances pour 2026 (loi n° 2026-103 du 19 février 2026)",
    emissionPenalty: "50 € par facture non émise sous forme électronique conforme, plafonné à 15 000 € par année civile (CGI, art. 1737 III)",
    eReportingPenalty: "500 € par transmission e-reporting manquante, plafonné à 15 000 € par année civile (CGI, art. 1788 D)",
    noPaReceptionPenalty: "500 € après mise en demeure de 3 mois restée infructueuse pour absence de Plateforme Agréée en réception, puis 1 000 € par trimestre supplémentaire (CGI, art. 1737)",
    sanctionsSummary:
      "Sanctions fiscales (loi de finances 2026) : 50 € par facture non conforme (CGI, art. 1737 III) et 500 € par transmission e-reporting manquante (CGI, art. 1788 D), chacun plafonné à 15 000 €/an, plus 500 € (+ 1 000 €/trimestre) pour absence de PA en réception après mise en demeure.",
  },
  vatRate: 0.20,
} as const;

export function getDaysUntil2027(now: Date = new Date()): number {
  const target = new Date("2027-09-01T00:00:00+02:00").getTime();
  return Math.max(0, Math.ceil((target - now.getTime()) / 86400000));
}

/** Safe JSON serialization for inline <script> blocks: neutralizes </script> breakouts */
export function safeJsonSerialize(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
