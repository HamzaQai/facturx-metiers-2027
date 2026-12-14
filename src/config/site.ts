export const SITE = {
  brand: "Baromètre Factur-X",
  tagline: "Comparateur indépendant des Plateformes Agréées (PA) par métier — Réforme 2026-2027",
  // Remplacer par le domaine .fr définitif après achat en Phase 3 (ex. barometre-facturx.fr — vérifié disponible AFNIC)
  url: "https://barometre-facturx.com",
  indexNowKey: "557f024a41a6745fbdf9c779293038f6",
  locale: "fr-FR",
  lastVerified: "2026-12-13",
  lastVerifiedHuman: "13 décembre 2026",
  updateFrequency: "Mensuelle (et à chaque mise à jour officielle de la liste DGFiP ou des grilles éditeurs)",
  dgfipOfficialListUrl: "https://www.impots.gouv.fr/je-consulte-la-liste-des-plateformes-agreees",
  legalCalendar: {
    receptionAndLargeEmitDate: "2026-09-01",
    pmeTpeMicroEmitDate: "2027-09-01",
    lawRef: "Loi de finances pour 2026 (loi n° 2026-103 du 19 février 2026)",
    penaltiesByYear: {
      "2026": {
        emissionPerInvoice: 50,
        emissionCapYear: 15000,
        emissionRef: "CGI, art. 1737 III (version en vigueur en 2026)",
        eReportingPerTransmission: 500,
        eReportingCapYear: 15000,
        eReportingRef: "CGI, art. 1788 D (version en vigueur en 2026)",
        noPaInitial: 500,
        noPaRepeatPerQuarter: 1000,
        noPaRef: "CGI, art. 1737 (après mise en demeure de 3 mois restée infructueuse, puis nouvelle mise en demeure par période trimestrielle)",
      },
      "2027": {
        emissionPerInvoice: 50,
        emissionCapYear: 15000,
        emissionRef: "CGI, art. 1737 III (version publiée au 01/01/2027)",
        eReportingPerTransmission: 250,
        eReportingCapYear: 15000,
        eReportingRef: "CGI, art. 1788 D (version publiée au 01/01/2027)",
        noPaInitial: 500,
        noPaRepeatPerQuarter: 1000,
        noPaRef: "CGI, art. 1737 (après mise en demeure de 3 mois restée infructueuse, puis nouvelle mise en demeure par période trimestrielle)",
      },
    },
    firstInfractionNote:
      "Droit à l'erreur : les amendes ne s'appliquent pas en cas de première infraction commise au cours de l'année civile en cours et des trois années précédentes si régularisée spontanément ou dans les 30 jours suivant une première demande de l'administration.",
    sanctionsSummary:
      "Sanctions maximales théoriques : 50 €/facture non conforme (CGI, art. 1737 III, plafonné à 15 000 €/an), e-reporting manquant (CGI, art. 1788 D : 500 €/transmission en 2026, 250 € selon la version publiée pour 2027, plafonné à 15 000 €/an), et 500 € après mise en demeure de 3 mois sans PA de réception (+ 1 000 € par trimestre après nouvelles mises en demeure).",
  },
  vatRate: 0.20,
} as const;

export function getPenaltyScheduleForDate(date: Date = new Date()) {
  return date.getFullYear() >= 2027
    ? SITE.legalCalendar.penaltiesByYear["2027"]
    : SITE.legalCalendar.penaltiesByYear["2026"];
}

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
