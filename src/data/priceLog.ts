export interface PriceLogEntry {
  date: string;
  platformId: string;
  platformName: string;
  tierName: string;
  eventType: "VERIFICATION_INITIALE" | "EVOLUTION_TARIF" | "STATUT_DGFIP";
  oldAnnualTtc: number | null;
  newAnnualTtc: number | null;
  sourceUrl: string;
  note: string;
}

export const PRICE_LOG: PriceLogEntry[] = [
  {
    date: "2026-12-13",
    platformId: "pennylane",
    platformName: "Pennylane",
    tierName: "Starter (1 utilisateur)",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 100.80,
    sourceUrl: "https://www.pennylane.com/fr/tarifs",
    note: "Relevé grille officielle : Starter à 7 € HT/mois (100,80 € TTC/an, compte pro requis, réservé indépendants solo, jusqu'à 1 200 factures/an), Basique 14 € HT, Essentiel 24 € HT (1 utilisateur), Premium 79 € HT. PA immatriculée DGFiP le 11/12/2025.",
  },
  {
    date: "2026-12-13",
    platformId: "tiime",
    platformName: "Tiime",
    tierName: "Free / Initial / Smart / Business",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 0,
    sourceUrl: "https://www.tiime.fr/tarifs",
    note: "Relevé grille officielle : Free 0 € (PA illimitée sans compte pro), Initial 9,99 € HT/mois (143,86 € TTC/an, compte pro requis), Smart 17,99 € HT/mois (259,06 € TTC/an), Business 24,99 € HT/mois (359,86 € TTC/an). PA immatriculée DGFiP (TIIME PDP) le 18/12/2025.",
  },
  {
    date: "2026-12-13",
    platformId: "indy",
    platformName: "Indy",
    tierName: "Essentiel / Plus / Autonomie",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 0,
    sourceUrl: "https://www.indy.fr/prix/",
    note: "Relevé grille officielle : Essentiel 0 € (PA + compte pro IBAN FR/CB inclus), Plus 9 € HT/mois annuel (129,60 € TTC/an), Autonomie 22 € HT/mois EI IR, 24 € HT/mois SCI/LMNP, 49 € HT/mois Sociétés. PA immatriculée DGFiP le 09/01/2026.",
  },
  {
    date: "2026-12-13",
    platformId: "qonto",
    platformName: "Qonto",
    tierName: "Qonto Facturation / Basic / Smart / Essential",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 0,
    sourceUrl: "https://qonto.com/fr/pricing",
    note: "Relevé grille officielle : Qonto Facturation (PA seule) 0 €, Basic Solo 9 € HT/mois (129,60 € TTC/an), Smart Solo 19 € HT/mois (273,60 € TTC/an, accès comptable), Essential Équipe 49 € HT/mois (705,60 € TTC/an). PA immatriculée DGFiP le 18/12/2025.",
  },
  {
    date: "2026-12-13",
    platformId: "shine",
    platformName: "Shine",
    tierName: "Free / Start / Plus / Business",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 0,
    sourceUrl: "https://www.shine.fr/tarifs/",
    note: "Relevé grille officielle : Free 0 € (3 virements/mois + PA), Start 9 € HT/mois annuel (129,60 € TTC/an), Plus 20 € HT/mois annuel (288 € TTC/an), Business 45 € HT/mois annuel (648 € TTC/an). Immatriculée DGFiP le 21/05/2026 sous Shine Solutions ApS.",
  },
  {
    date: "2026-12-13",
    platformId: "abby",
    platformName: "Abby",
    tierName: "Basique / Start / Plus / Premium",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 0,
    sourceUrl: "https://abby.fr/tarifs",
    note: "Relevé grille officielle : Basique 0 € (factures/devis illimités + PA, sans gestion TVA ni acomptes avancés), Start 9 € HT/mois (API URSSAF & SAP), Plus 15 € HT/mois (compte pro + gestion TVA), Premium 33 € HT/mois. PA immatriculée DGFiP le 29/01/2026.",
  },
  {
    date: "2026-12-13",
    platformId: "axonaut",
    platformName: "Axonaut",
    tierName: "TPE Tout-Inclus (1 an)",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 1117.44,
    sourceUrl: "https://axonaut.com/content/prix",
    note: "Relevé grille officielle : 77,60 € HT/mois/utilisateur en engagement 1 an (1 117,44 € TTC/an), 97 € HT/mois sans engagement, 67,90 € HT sur 2 ans, 58,20 € HT sur 3 ans. PA immatriculée DGFiP le 08/01/2026.",
  },
  {
    date: "2026-12-13",
    platformId: "freebe",
    platformName: "Freebe",
    tierName: "Micro / EI / Société (annuel)",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 150.00,
    sourceUrl: "https://www.freebe.me/tarifs",
    note: "Relevé grille officielle : 150 € TTC/an Micro, 250 € HT/an EI (300 € TTC), 450 € HT/an Société (540 € TTC). Statut Solution Compatible raccordée à SUPER PDP (immatriculée DGFiP le 22/12/2025).",
  },
  {
    date: "2026-12-13",
    platformId: "henrri",
    platformName: "Henrri",
    tierName: "Pro / Expert / Smart",
    eventType: "VERIFICATION_INITIALE",
    oldAnnualTtc: null,
    newAnnualTtc: 0,
    sourceUrl: "https://www.henrri.com/nos-formules/",
    note: "Relevé grille officielle : Pro 0 € (illimité avec mention Henrri), Expert 5 € HT/mois annuel (72 € TTC/an, jusqu'à 5 utilisateurs), Smart 17 € HT/mois annuel (244,80 € TTC/an). Solution Compatible via PA partenaires (Pennylane, Cegid, ACD).",
  },
];
