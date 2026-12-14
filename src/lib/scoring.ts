import {
  PLATFORMS,
  type InvoiceVolume,
  type LegalStatus,
  type Platform,
  type PricingTier,
  type SectorId,
} from "../data/platforms.ts";
import { SITE, getPenaltyScheduleForDate } from "../config/site.ts";

export interface SimulationInput {
  status: LegalStatus;
  sector: SectorId;
  volume: InvoiceVolume;
  needsBank: boolean;
  hasAccountant: boolean;
  /** True when user recovers VAT (scores & sorts on HT); false when in franchise/exempt (scores & sorts on TTC) */
  recoversVat: boolean;
}

export interface ScoredRecommendation {
  platform: Platform;
  recommendedTier: PricingTier;
  score: number; // 0..100
  annualCostTtc: number;
  annualCostHt: number;
  effectiveAnnualCost: number; // HT if recoversVat, TTC otherwise
  costBasisLabel: "HT/an (TVA récupérable)" | "TTC/an (coût net)";
  isCustomQuoteVolume: boolean;
  monthlyCostHt: number;
  volumeCapNote: string | null;
  fitReasons: string[];
  tradeoffs: string[];
  badgeLabel: string;
}

export interface PenaltyExposure {
  estimatedInvoicesYear: number;
  maxEmissionPenaltyYear: number;
  noPaReceptionInitial: number;
  eReportingPerTransmission2026: number;
  eReportingPerTransmission2027: number;
  capPerObligation: number;
}

export interface LegalCalendarInfo {
  statusLabel: string;
  receptionDate: string;
  receptionActive: boolean;
  emissionDate: string;
  eReportingScope: string;
  specificAlert: string;
  sanctionSummary: string;
}

export function defaultRecoversVatFor(status: LegalStatus, sector?: SectorId): boolean {
  if (status === "micro" || status === "association") return false;
  if (sector === "sante_liberal") return false;
  return true;
}

export const DEFAULT_SIMULATION: SimulationInput = {
  status: "micro",
  sector: "btp",
  volume: "1-10",
  needsBank: false,
  hasAccountant: false,
  recoversVat: false,
};

export const STATUS_LABELS: Record<LegalStatus, string> = {
  micro: "Micro-entreprise / Auto-entrepreneur",
  ei: "Entreprise Individuelle (EI au réel)",
  eurl_sasu: "EURL / SASU",
  sarl_sas: "SARL / SAS (PME-TPE)",
  liberal: "Profession libérale (BNC)",
  association: "Association loi 1901",
};

export const STATUS_SHORT_LABELS: Record<LegalStatus, string> = {
  micro: "Micro-entreprise",
  ei: "Entreprise Individuelle",
  eurl_sasu: "EURL / SASU",
  sarl_sas: "SARL / SAS",
  liberal: "Profession libérale",
  association: "Association loi 1901",
};

export const SECTOR_LABELS: Record<SectorId, string> = {
  btp: "BTP & Artisans",
  it_freelance: "Consultant IT / Freelance",
  ecommerce: "E-commerce & Vente en ligne",
  sante_liberal: "Santé & Paramédical / Libéral",
  agence_services: "Agence, Conseil & Services B2B",
  commerce_resto: "Commerce & Restauration",
  immo_lmnp: "LMNP & SCI (Immobilier)",
  archi_inge: "Architecture & Ingénierie",
};

export const SECTOR_SHORT_LABELS: Record<SectorId, string> = {
  btp: "BTP & Artisans",
  it_freelance: "IT & Freelance",
  ecommerce: "E-commerce",
  sante_liberal: "Santé & Libéral",
  agence_services: "Agence & Conseil",
  commerce_resto: "Commerce & Resto",
  immo_lmnp: "LMNP & SCI",
  archi_inge: "Archi & Ingénierie",
};

/**
 * Tier-conditioned honest limitations:
 * Never display a lower-tier caveat (e.g. "Smart 19 €" on Qonto Essential 49 €,
 * "forfait Free 3 virements" on Shine Plus, or "Initial" on Tiime Smart).
 * Explicitly clarifies Pennylane Starter (84 € HT solo + Compte Pro) vs Basique (168 € HT société).
 */
export function buildTierTradeoffs(
  platform: Platform,
  tier: PricingTier,
  input: SimulationInput,
  isCustomQuoteVolume: boolean
): string[] {
  const list: string[] = [];

  if (isCustomQuoteVolume && tier.maxInvoicesYear) {
    list.push(
      `Volume > 100/mois au-delà du plafond inclus (${tier.maxInvoicesYear.toLocaleString("fr-FR")} fact./an) : tarif exact sur devis éditeur.`
    );
  }

  switch (platform.id) {
    case "qonto": {
      if (!tier.includesAccountantCollab) {
        list.push(
          "L'accès expert-comptable dédié n'est inclus qu'à partir du forfait Smart (19 € HT/mois)."
        );
      } else if (tier.id === "qonto-smart") {
        list.push(
          "Mono-utilisateur (multi-utilisateurs dès Essential 49 € HT/m) ; relances auto avancées en option (+12 € HT/m)."
        );
      } else if (tier.id === "qonto-essential") {
        list.push(
          "Tarif 49 € HT/mois avec engagement annuel (59 € HT/m sans engagement) ; conçu pour équipes et sociétés."
        );
      }
      list.push(
        "Ne remplace pas un logiciel de production comptable complet (pas de liasse fiscale intégrée)."
      );
      break;
    }

    case "pennylane": {
      if (tier.id === "pennylane-starter") {
        list.push(
          "Starter (84 € HT/an · 7 € HT/m) réservé aux indépendants solo avec Compte Pro Pennylane activé — sinon Basique (168 € HT/an)."
        );
        list.push(
          "Plafonné à 1 200 factures/an incluses (sur devis au-delà) ; aucune formule gratuite permanente."
        );
      } else if (tier.id === "pennylane-basique") {
        list.push(
          "Starter (84 € HT/an) étant réservé aux indépendants solo avec Compte Pro, ce profil démarre sur Basique (168 € HT/an · 14 € HT/m)."
        );
        list.push(
          "1 accès Gestion inclus et 1 200 factures/an max. (accès additionnels et volumes supérieurs facturés en sus)."
        );
      } else {
        list.push(
          "Pas de formule gratuite permanente ; 1 accès Gestion de base inclus (accès supplémentaires sur grille PME)."
        );
        list.push(
          "Plafonné à 1 200 factures/an incluses sur la grille standard (tarification volume sur devis au-delà)."
        );
      }
      break;
    }

    case "tiime": {
      if (tier.id === "tiime-free") {
        list.push(
          "Pas de compte pro ni de synchronisation bancaire sur Free (inclus dès Initial 9,99 € HT/m ou Smart 17,99 € HT/m)."
        );
        list.push(
          input.status === "micro"
            ? "Déclaration URSSAF micro-entreprise annoncée « Bientôt » sur la grille officielle au 13/12/2026."
            : "Pas de génération autonome de liasse fiscale (conçu pour travailler avec un expert-comptable)."
        );
      } else if (tier.id === "tiime-initial") {
        list.push(
          "Le plan Initial (9,99 € HT/mois) impose l'ouverture du compte pro Tiime et ne synchronise pas de banque externe."
        );
        list.push(
          "Pas de génération autonome de liasse fiscale (conçu pour travailler avec un expert-comptable)."
        );
      } else if (tier.id === "tiime-smart") {
        list.push(
          "Relances impayés automatiques et liens de paiement sur factures réservés au plan Business (24,99 € HT/m)."
        );
        list.push(
          "Pas de génération autonome de liasse fiscale (conçu pour travailler avec un expert-comptable)."
        );
      } else {
        list.push(
          "Pas de génération autonome de liasse fiscale (conçu pour travailler avec un expert-comptable)."
        );
        list.push(
          "Pas de module CRM ou gestion de stocks intégré (centré facturation, trésorerie et lien cabinet)."
        );
      }
      break;
    }

    case "shine": {
      if (tier.id === "shine-free") {
        list.push(
          "Le forfait Free plafonne les virements gratuits à 3/mois (0,50 € HT au-delà) et restreint le nombre de clients."
        );
        list.push(
          "Accès expert-comptable et quotas étendus disponibles dès Start (9 € HT/mois)."
        );
      } else if (tier.id === "shine-start") {
        list.push(
          "30 virements/mois inclus ; relances d'impayés automatiques réservées au palier Plus (20 € HT/mois)."
        );
        list.push(
          "Moins complet que Pennylane ou Axonaut pour la facturation complexe multi-lignes ou chantiers."
        );
      } else {
        list.push(
          "Ne génère pas de liasse fiscale autonome (exports vers votre expert-comptable)."
        );
        list.push(
          "Moins poussé qu'un ERP/CRM pour le suivi de projets, stocks ou chantiers complexes."
        );
      }
      break;
    }

    case "indy": {
      list.push(
        "Le compte pro intégré (via Swan) n'accepte ni dépôt d'espèces ni encaissement de chèques."
      );
      if (tier.id === "indy-essentiel") {
        list.push(
          "Relances auto (Plus 9 € HT/m) et déclarations fiscales (Autonomie) en option ; moins orienté cabinet externe."
        );
      } else {
        list.push(
          "Pensé pour l'autonomie fiscale : moins orienté collaboration cabinet traditionnel que Tiime ou Pennylane."
        );
      }
      break;
    }

    case "abby": {
      if (tier.id === "abby-basique") {
        list.push(
          "Offre Basique (0 €) centrée sur la franchise de TVA : API URSSAF dès Start (9 € HT/m) et compte pro dès Plus (15 € HT/m)."
        );
        list.push(
          "Écosystème d'experts-comptables plus restreint que Tiime ou Pennylane."
        );
      } else if (tier.id === "abby-start") {
        list.push(
          "Compte pro intégré (IBAN FR + carte) et relances automatiques disponibles à partir de Plus (15 € HT/mois)."
        );
        list.push(
          "Écosystème d'experts-comptables plus restreint que Tiime ou Pennylane."
        );
      } else {
        list.push(
          "Écosystème d'experts-comptables plus réduit que Tiime ou Pennylane pour les sociétés (SARL/SAS)."
        );
        list.push(
          "Tarif mensuel affiché (remise annuelle jusqu'à -20 % selon formule sur abby.fr)."
        );
      }
      break;
    }

    case "axonaut": {
      list.push(
        "Ticket d'entrée élevé (77,60 € HT/m sur 1 an, 97 € sans engagement) — inadapté aux petits volumes solo."
      );
      list.push(
        "Facturation par utilisateur (coût cumulé pour une équipe) ; aucune offre gratuite permanente."
      );
      break;
    }

    case "freebe": {
      list.push(
        "Solution Compatible uniquement (non PA directe : transite via la PA immatriculée Super PDP)."
      );
      if (tier.id === "freebe-societe") {
        list.push(
          "En société (37,50 € HT/m), plus cher que Tiime Smart ou Pennylane Essentiel sans inclure de compte pro."
        );
      } else {
        list.push(
          "Pas de compte bancaire professionnel intégré ni de formule gratuite permanente (essai 30 jours)."
        );
      }
      break;
    }

    case "henrri": {
      if (tier.id === "henrri-pro") {
        list.push(
          "Solution Compatible (via PA partenaires) ; mention « Henrri » sur factures gratuites (retirée dès Expert 5 € HT/m)."
        );
      } else {
        list.push(
          "Solution Compatible uniquement (non PA directe : transite via PA partenaires Pennylane, Cegid ou ACD)."
        );
      }
      list.push(
        "Pas de compte pro bancaire ni de déclarations fiscales automatisées."
      );
      break;
    }

    default: {
      list.push(...platform.limitations.slice(0, 2));
    }
  }

  return list.slice(0, 2);
}

export const VOLUME_LABELS: Record<InvoiceVolume, string> = {
  "1-10": "1 à 10 factures / mois",
  "11-50": "11 à 50 factures / mois",
  "51-100": "51 à 100 factures / mois (≤ 1 200/an)",
  "100+": "Plus de 100 factures / mois (> 1 200/an)",
};

export const VOLUME_SHORT_LABELS: Record<InvoiceVolume, string> = {
  "1-10": "1–10 / m",
  "11-50": "11–50 / m",
  "51-100": "51–100 / m",
  "100+": "100+ / m",
};

export function normalizeVolume(raw: string | null): InvoiceVolume | null {
  if (!raw) return null;
  if (raw === "1-10" || raw === "11-50" || raw === "51-100" || raw === "100+") return raw;
  // Backward compatibility for legacy shared links with volume=50+
  if (raw === "50+") return "51-100";
  return null;
}

export function estimatePenaltyExposure(volume: InvoiceVolume, date: Date = new Date()): PenaltyExposure {
  const sched2026 = SITE.legalCalendar.penaltiesByYear["2026"];
  const sched2027 = SITE.legalCalendar.penaltiesByYear["2027"];
  const active = getPenaltyScheduleForDate(date);
  const monthlyMidpoint =
    volume === "1-10" ? 5 : volume === "11-50" ? 30 : volume === "51-100" ? 75 : 150;
  const estimatedInvoicesYear = monthlyMidpoint * 12;
  const maxEmissionPenaltyYear = Math.min(
    active.emissionCapYear,
    estimatedInvoicesYear * active.emissionPerInvoice
  );
  return {
    estimatedInvoicesYear,
    maxEmissionPenaltyYear,
    noPaReceptionInitial: active.noPaInitial,
    eReportingPerTransmission2026: sched2026.eReportingPerTransmission,
    eReportingPerTransmission2027: sched2027.eReportingPerTransmission,
    capPerObligation: active.emissionCapYear,
  };
}

/**
 * Strict eligibility filter BEFORE scoring (Super Board BLOCKER #2):
 * If user explicitly requires an integrated bank account OR accountant collaboration,
 * platforms with ZERO qualifying tier for that status are excluded (never fall back to an ineligible tier).
 */
export function selectBestTier(platform: Platform, input: SimulationInput): PricingTier | null {
  const statusTiers = platform.tiers.filter((t) =>
    t.applicableStatuses.includes(input.status)
  );
  if (statusTiers.length === 0) return null;

  let candidates = statusTiers;

  // Hard constraint 1: integrated bank account explicitly requested
  if (input.needsBank) {
    candidates = candidates.filter((t) => t.includesBankAccount);
    if (candidates.length === 0) return null;
  }

  // Hard constraint 2: accountant collaboration explicitly requested
  if (input.hasAccountant) {
    candidates = candidates.filter((t) => t.includesAccountantCollab);
    if (candidates.length === 0) return null;
  }

  // Hard constraint 3: high volume (> 50/mo) requires tiers supporting high volume
  if (input.volume === "51-100" || input.volume === "100+") {
    const highVol = candidates.filter((t) => t.supportsHighVolume);
    if (highVol.length === 0) return null;
    candidates = highVol;
  }

  // Medium volume on Shine avoids restricted 3-transfer Free tier
  if (input.volume === "11-50" && platform.id === "shine") {
    const paid = candidates.filter((t) => t.annualHt > 0);
    if (paid.length > 0) candidates = paid;
  }

  // Special case: Indy Autonomie EI/BNC/LMNP when user operates without an external accountant
  if (platform.id === "indy" && !input.hasAccountant) {
    if (input.sector === "immo_lmnp" && input.status === "ei") {
      const lmnp = candidates.find((t) => t.id === "indy-autonomie-lmnp");
      if (lmnp) return lmnp;
    }
    if ((input.status === "ei" || input.status === "liberal") && input.volume !== "1-10") {
      const eiAuto = candidates.find((t) => t.id === "indy-autonomie-ei");
      if (eiAuto) return eiAuto;
    }
  }

  const getCost = (t: PricingTier) => (input.recoversVat ? t.annualHt : t.annualTtc);
  const sorted = [...candidates].sort((a, b) => getCost(a) - getCost(b));
  return sorted[0] ?? null;
}

/**
 * Transparent 100-point scoring formula (strictly aligned with /methodologie/):
 *  1. Sector affinity: 0..30 pts (affinity 1..10 × 3)
 *  2. Bank account match: 0..18 pts
 *  3. Accountant ecosystem OR Accounting autonomy: 0..18 pts (strictly gated on eligible tier)
 *  4. Official DGFiP PA status: 14 pts (PA directe) vs 8 pts (Solution Compatible)
 *  5. Volume & operational depth fit: 0..10 pts
 *  6. Effective annual cost efficiency (HT if recoversVat, TTC otherwise): 0..10 pts (0 pts if > tier maxInvoicesYear => Sur devis)
 * ZERO undocumented adjustments, ZERO affiliate bias.
 */
export function scorePlatform(platform: Platform, input: SimulationInput): ScoredRecommendation | null {
  if (!platform.supportedStatuses.includes(input.status)) {
    return null;
  }

  const tier = selectBestTier(platform, input);
  if (!tier) return null;

  const isCustomQuoteVolume = Boolean(
    input.volume === "100+" && tier.maxInvoicesYear && tier.maxInvoicesYear <= 1200
  );

  const effectiveAnnualCost = input.recoversVat ? tier.annualHt : tier.annualTtc;
  const costBasisLabel: ScoredRecommendation["costBasisLabel"] = input.recoversVat
    ? "HT/an (TVA récupérable)"
    : "TTC/an (coût net)";

  let rawScore = 0;

  // 1. Sector affinity (0..30 pts)
  rawScore += (platform.sectorAffinities[input.sector] ?? 6) * 3.0;

  // 2. Bank account match (0..18 pts)
  if (input.needsBank) {
    rawScore += 18; // Guaranteed true by strict selectBestTier filter
  } else {
    rawScore += !platform.bankAccountRequiredForPaidStart || effectiveAnnualCost === 0 ? 15 : 9;
  }

  // 3. Accountant collaboration vs Accounting autonomy (0..18 pts)
  if (input.hasAccountant) {
    rawScore += Math.min(18, platform.accountantEcosystemScore * 1.6 + 2);
  } else {
    const urssafBonus = input.status === "micro" && platform.urssafIntegration ? 3 : 0;
    rawScore += Math.min(18, platform.accountingAutonomyScore * 1.5 + urssafBonus);
  }

  // 4. Official DGFiP PA status (14 pts direct PA vs 8 pts Solution Compatible)
  rawScore += platform.paStatus === "PA_IMMATRICULEE" ? 14 : 8;

  // 5. Volume & operational depth fit (strictly 0..10 pts)
  let volumePts = 0;
  if (input.volume === "100+") {
    volumePts = isCustomQuoteVolume
      ? Math.max(0, platform.invoicingDepthScore * 0.5)
      : platform.invoicingDepthScore * 0.7 + 3;
  } else if (input.volume === "51-100") {
    volumePts = platform.invoicingDepthScore * 0.7 + 3;
  } else if (input.volume === "11-50") {
    volumePts = platform.invoicingDepthScore * 0.7 + (tier.includesAutoReminders ? 3 : 1);
  } else {
    volumePts = platform.freeTierAvailable ? 9 : 6;
  }
  rawScore += Math.max(0, Math.min(10, volumePts));

  // 6. Real annual cost efficiency on chosen HT/TTC basis (0..10 pts; 0 pts if custom quote required)
  if (isCustomQuoteVolume) {
    rawScore += 0;
  } else if (effectiveAnnualCost === 0) {
    rawScore += 10;
  } else if (effectiveAnnualCost <= 160) {
    rawScore += 8.5;
  } else if (effectiveAnnualCost <= 350) {
    rawScore += 6.5;
  } else if (effectiveAnnualCost <= 720) {
    rawScore += 4.5;
  } else {
    rawScore += 1.5;
  }

  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  const volumeCapNote = tier.maxInvoicesYear
    ? isCustomQuoteVolume
      ? `Sur devis au-delà de ${tier.maxInvoicesYear.toLocaleString("fr-FR")} factures/an`
      : `Jusqu'à ${tier.maxInvoicesYear.toLocaleString("fr-FR")} factures/an incluses`
    : null;

  const fitReasons: string[] = [];
  if (platform.paStatus === "PA_IMMATRICULEE" && platform.dgfipRegistrationDate) {
    fitReasons.push(
      `Plateforme Agréée DGFiP immatriculée (${formatFrDate(platform.dgfipRegistrationDate)}).`
    );
  } else if (platform.partnerPaNote) {
    fitReasons.push(`Solution Compatible : ${platform.partnerPaNote}.`);
  }

  if (isCustomQuoteVolume) {
    fitReasons.push(
      `Formule ${tier.name} plafonnée à ${tier.maxInvoicesYear?.toLocaleString("fr-FR")} factures/an (tarification volume sur devis au-delà).`
    );
  } else if (effectiveAnnualCost === 0) {
    fitReasons.push(`Formule ${tier.name} à 0 €/an vérifiée sur le site éditeur.`);
  } else {
    fitReasons.push(
      `Formule ${tier.name} : ${formatEur(tier.annualHt)} HT/an (${formatEur(tier.annualTtc)} TTC/an).`
    );
  }

  if (input.needsBank && tier.includesBankAccount) {
    fitReasons.push("Compte pro IBAN français + carte directement intégré dans la formule.");
  } else if (input.hasAccountant && tier.includesAccountantCollab) {
    fitReasons.push("Accès expert-comptable inclus dans la formule retenue.");
  } else if (!input.hasAccountant && platform.accountingAutonomyScore >= 8) {
    fitReasons.push("Forte autonomie comptable et fiscale (déclarations & suivi seuils).");
  }

  const tradeoffs = buildTierTradeoffs(platform, tier, input, isCustomQuoteVolume);

  let badgeLabel = "Recommandé";
  if (isCustomQuoteVolume) {
    badgeLabel = "Sur devis > 1 200 fact./an";
  } else if (effectiveAnnualCost === 0 && platform.paStatus === "PA_IMMATRICULEE") {
    badgeLabel = "PA gratuite 0 €";
  } else if (input.needsBank && tier.includesBankAccount) {
    badgeLabel = "PA + Compte pro";
  } else if (input.hasAccountant && tier.includesAccountantCollab && platform.accountantEcosystemScore >= 9) {
    badgeLabel = "Idéal expert-comptable";
  } else if (!input.hasAccountant && platform.accountingAutonomyScore >= 9) {
    badgeLabel = "Autonomie fiscale";
  }

  return {
    platform,
    recommendedTier: tier,
    score,
    annualCostTtc: tier.annualTtc,
    annualCostHt: tier.annualHt,
    effectiveAnnualCost,
    costBasisLabel,
    isCustomQuoteVolume,
    monthlyCostHt: tier.monthlyHtAnnualBilling,
    volumeCapNote,
    fitReasons: fitReasons.slice(0, 3),
    tradeoffs: tradeoffs.slice(0, 2),
    badgeLabel,
  };
}

export function simulateRecommendations(
  input: SimulationInput,
  limit = 9
): ScoredRecommendation[] {
  const results = PLATFORMS.map((p) => scorePlatform(p, input)).filter(
    (r): r is ScoredRecommendation => r !== null
  );

  // Documented deterministic tie-breakers (aligned with /methodologie/):
  // 1. Score desc -> 2. Fixed price before custom quote -> 3. Effective annual cost (HT or TTC) asc -> 4. Direct PA before SC -> 5. Name asc
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.isCustomQuoteVolume !== b.isCustomQuoteVolume) {
      return a.isCustomQuoteVolume ? 1 : -1;
    }
    if (a.effectiveAnnualCost !== b.effectiveAnnualCost) {
      return a.effectiveAnnualCost - b.effectiveAnnualCost;
    }
    if (a.platform.paStatus !== b.platform.paStatus) {
      return a.platform.paStatus === "PA_IMMATRICULEE" ? -1 : 1;
    }
    return a.platform.name.localeCompare(b.platform.name, "fr");
  });

  return results.slice(0, limit);
}

export function getLegalCalendarForStatus(
  status: LegalStatus,
  sector?: SectorId,
  date: Date = new Date()
): LegalCalendarInfo {
  const statusLabel = STATUS_LABELS[status];
  const sched = getPenaltyScheduleForDate(date);
  const yearLabel = date.getFullYear() >= 2027 ? "2027" : "2026";
  const baseSanction = `Barème ${yearLabel} : ${sched.emissionPerInvoice} €/facture non conforme (CGI, art. 1737 III) et ${sched.eReportingPerTransmission} €/transmission e-reporting manquante (CGI, art. 1788 D), chacun plafonné à ${sched.emissionCapYear.toLocaleString("fr-FR")} €/an, plus ${sched.noPaInitial} € après mise en demeure sans PA en réception.`;

  if (status === "association" && sector === "sante_liberal") {
    return {
      statusLabel: `${statusLabel} (secteur santé / médico-social)`,
      receptionDate: "1er septembre 2026 (pour les activités assujetties à la TVA)",
      receptionActive: true,
      emissionDate: "1er septembre 2027 (uniquement hors soins exonérés art. 261-4-1° CGI)",
      eReportingScope:
        "Double vérification nécessaire : les activités non lucratives hors champ TVA et les actes de soins exonérés (art. 261-4-1° CGI) restent hors e-invoicing/e-reporting. Toute activité lucrative taxable sectorisée (formations non exonérées, location équipée, ventes) suit le calendrier 2026-2027.",
      specificAlert:
        "Association mixte santé : distinguez achats fournisseurs (réception PA si assujettie), soins exonérés (hors champ) et recettes commerciales annexes (e-invoicing B2B / e-reporting B2C).",
      sanctionSummary: baseSanction,
    };
  }

  if (status === "association") {
    return {
      statusLabel,
      receptionDate: "1er septembre 2026 (si assujettie à la TVA)",
      receptionActive: true,
      emissionDate: "1er septembre 2027 (si assujettie à la TVA)",
      eReportingScope:
        "Uniquement si l'association réalise des activités lucratives assujetties à la TVA (même en franchise en base). Les associations strictement non lucratives hors champ TVA ne sont pas soumises à l'émission, mais peuvent recevoir des e-factures.",
      specificAlert:
        "Vérifiez votre statut fiscal TVA (secteur lucratif / franchise en base) : une association purement non assujettie reste hors périmètre obligatoire, mais une association fiscalisée suit le calendrier PME/TPE.",
      sanctionSummary: baseSanction,
    };
  }

  if (sector === "sante_liberal") {
    return {
      statusLabel,
      receptionDate: "1er septembre 2026 (en vigueur pour les assujettis)",
      receptionActive: true,
      emissionDate: "1er septembre 2027 (opérations taxables uniquement ; soins art. 261-4-1° CGI exclus)",
      eReportingScope:
        "Distinction par opération : (1) actes de soins à la personne exonérés (art. 261-4-1° CGI) = hors champ e-invoicing et e-reporting ; (2) ventes de matériel, expertises ou formations taxables = e-invoicing B2B / e-reporting B2C au 1er sept. 2027 ; (3) achats fournisseurs = réception PA pour les structures assujetties.",
      specificAlert:
        "Un même cabinet peut cumuler des soins exonérés (hors réforme) et des recettes annexes taxables (soumises). Vérifiez si vous êtes exonéré intégral ou assujetti partiel.",
      sanctionSummary: baseSanction,
    };
  }

  if (status === "micro") {
    return {
      statusLabel,
      receptionDate: "1er septembre 2026 (déjà en vigueur)",
      receptionActive: true,
      emissionDate: "1er septembre 2027",
      eReportingScope:
        "Même en franchise en base de TVA (art. 293 B du CGI) ou en cas d'option/dépassement TVA, le micro-entrepreneur est assujetti : réception PA obligatoire depuis le 1er sept. 2026 ; émission structurée (Factur-X, UBL ou CII) en B2B France et e-reporting (ventes B2C / étranger) dès le 1er sept. 2027.",
      specificAlert:
        "La franchise en base de TVA ne dispense PAS de la réforme 2027. Plusieurs PA immatriculées DGFiP (0 €/an) couvrent l'obligation légale sans abonnement.",
      sanctionSummary: baseSanction,
    };
  }

  return {
    statusLabel,
    receptionDate: "1er septembre 2026 (déjà en vigueur)",
    receptionActive: true,
    emissionDate: "1er septembre 2027 (PME, TPE et indépendants)",
    eReportingScope:
      "Émission obligatoire via Plateforme Agréée pour toute facture B2B domestique (formats Factur-X, UBL ou CII) et e-reporting obligatoire pour les ventes B2C, transactions internationales et données d'encaissement (prestations de services).",
    specificAlert:
      "Votre entreprise doit déjà disposer d'une adresse de réception dans l'annuaire central (PPF) via une Plateforme Agréée depuis le 1er septembre 2026 afin de recevoir les factures des grandes entreprises et ETI.",
    sanctionSummary: baseSanction,
  };
}

export function formatEur(amount: number): string {
  if (amount === 0) return "0 €";
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(amount);
}

export interface VolumeCurvePoint {
  volume: InvoiceVolume;
  shortLabel: string;
  effectiveAnnualCost: number | null; // null if tier ineligible at this volume
  tierName: string | null;
  isCustomQuote: boolean;
}

export interface PlatformCostCurveSeries {
  platformId: string;
  platformName: string;
  rank: number; // 1 | 2 | 3
  points: VolumeCurvePoint[];
  hasTierJump: boolean;
  hasCustomQuoteCap: boolean;
}

export interface VolumeCostCurveData {
  volumes: InvoiceVolume[];
  activeVolume: InvoiceVolume;
  recoversVat: boolean;
  unitLabel: "HT/an" | "TTC/an";
  maxCost: number;
  series: PlatformCostCurveSeries[];
}

export const ALL_VOLUMES: InvoiceVolume[] = ["1-10", "11-50", "51-100", "100+"];

/**
 * Computes the real 12-month annual cost curve across all 4 invoice volume tiers
 * for the Top 3 currently recommended platforms (100% real scoring math, zero synthetic points).
 */
export function buildVolumeCostCurve(
  input: SimulationInput,
  top3Override?: ScoredRecommendation[]
): VolumeCostCurveData {
  const top3 = top3Override ?? simulateRecommendations(input, 3);
  let maxCost = 0;

  const series: PlatformCostCurveSeries[] = top3.map((rec, idx) => {
    const points: VolumeCurvePoint[] = ALL_VOLUMES.map((vol) => {
      const scored = scorePlatform(rec.platform, { ...input, volume: vol });
      if (!scored) {
        return {
          volume: vol,
          shortLabel: VOLUME_SHORT_LABELS[vol],
          effectiveAnnualCost: null,
          tierName: null,
          isCustomQuote: false,
        };
      }
      if (scored.effectiveAnnualCost > maxCost) {
        maxCost = scored.effectiveAnnualCost;
      }
      return {
        volume: vol,
        shortLabel: VOLUME_SHORT_LABELS[vol],
        effectiveAnnualCost: scored.effectiveAnnualCost,
        tierName: scored.recommendedTier.name.split(" (")[0],
        isCustomQuote: scored.isCustomQuoteVolume,
      };
    });

    const finiteCosts = points
      .map((pt) => pt.effectiveAnnualCost)
      .filter((v): v is number => v !== null);
    const hasTierJump =
      finiteCosts.length >= 2 && Math.max(...finiteCosts) - Math.min(...finiteCosts) > 0;
    const hasCustomQuoteCap = points.some((pt) => pt.isCustomQuote);

    return {
      platformId: rec.platform.id,
      platformName: rec.platform.name,
      rank: idx + 1,
      points,
      hasTierJump,
      hasCustomQuoteCap,
    };
  });

  // Always pick a clean ceiling divisible by 3 so Y-axis ticks are round euros (e.g. 0/200/400/600 or 0/300/600/900)
  const niceMax =
    maxCost === 0
      ? 150
      : maxCost <= 150
        ? 180
        : maxCost <= 300
          ? 360
          : maxCost <= 540
            ? 600
            : maxCost <= 810
              ? 900
              : Math.ceil(maxCost / 300) * 300;

  return {
    volumes: ALL_VOLUMES,
    activeVolume: input.volume,
    recoversVat: input.recoversVat,
    unitLabel: input.recoversVat ? "HT/an" : "TTC/an",
    maxCost: niceMax,
    series,
  };
}

export interface TimelineProgressInfo {
  /** 0..100 percentage elapsed between 2026-09-01 (Reception) and 2027-09-01 (Emission PME/TPE) */
  percentElapsed: number;
  daysUntil2027: number;
  todayHumanFr: string;
}

export function getTimelineProgress(now: Date = new Date()): TimelineProgressInfo {
  const startMs = new Date("2026-09-01T00:00:00+02:00").getTime();
  const endMs = new Date("2027-09-01T00:00:00+02:00").getTime();
  const nowMs = now.getTime();
  const rawPct = ((nowMs - startMs) / (endMs - startMs)) * 100;
  const percentElapsed = Math.max(4, Math.min(96, Math.round(rawPct * 10) / 10));
  const daysUntil2027 = Math.max(0, Math.ceil((endMs - nowMs) / 86400000));
  const todayHumanFr = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);
  return { percentElapsed, daysUntil2027, todayHumanFr };
}

export type TcoScenarioMode = "stable" | "evolution";

export interface TcoPlatformRow {
  rank: number;
  platformId: string;
  platformName: string;
  tierName: string;
  year1Cost: number;
  year2Cost: number;
  year3Cost: number;
  total3Years: number;
  isCustomQuote: boolean;
  /** Delta label comparing Year 2–3 vs Year 1 (e.g. "0 € à tarif public constant", "×2 en An 2–3", "-25 % (engagement 36 mois)") */
  deltaTag: string;
  deltaTone: "emerald" | "amber" | "blue" | "slate";
  /** Factual 1-line explanation grounded strictly in verified public tiers */
  stepNote: string;
  /** Extra cost over 36 months if paying monthly without annual commitment (null if not published/0) */
  monthlyNoCommit3YearExtra: number | null;
  /** Included consolidated modules (strictly from verified tier flags) */
  consolidationTags: string[];
  /** Transparent market range label of separate tools replaced (null if standalone PA) */
  consolidationNote: string | null;
}

export interface Tco3YearProjection {
  mode: TcoScenarioMode;
  recoversVat: boolean;
  unitLabel: string;
  max3YearTotal: number;
  rows: TcoPlatformRow[];
}

function roundMoney(v: number): number {
  return Math.round(v * 100) / 100;
}

function tierEffectiveAnnual(tier: PricingTier, recoversVat: boolean): number {
  return recoversVat ? tier.annualHt : tier.annualTtc;
}

/**
 * Pure deterministic 3-Year TCO Projection (Year 1 vs Years 2–3) strictly from verified Phase-0 tariffs.
 * Exposes real documented step-ups (e.g. Shine Free 3-transfer cap, Pennylane Starter->Basique x2,
 * Abby API URSSAF, Qonto Smart accountant access, Axonaut -25% 3-year rate) & consolidation scope.
 * Never alters Art. D.111-7 ranking scores.
 */
export function buildTco3YearProjection(
  input: SimulationInput,
  top3Override?: ScoredRecommendation[],
  mode: TcoScenarioMode = "stable"
): Tco3YearProjection {
  const top3 = top3Override ?? simulateRecommendations(input, 3);
  const unit = input.recoversVat ? "HT" : "TTC";
  let max3YearTotal = 0;

  const rows: TcoPlatformRow[] = top3.map((rec, idx) => {
    const tier = rec.recommendedTier;
    let y1 = rec.isCustomQuoteVolume ? rec.effectiveAnnualCost : tierEffectiveAnnual(tier, input.recoversVat);
    let y2 = y1;
    let y3 = y1;
    let tierChangedInEvolution = false;
    let deltaTag = y1 === 0 ? "0 € sur 3 ans" : "Tarif constant";
    let deltaTone: TcoPlatformRow["deltaTone"] = y1 === 0 ? "emerald" : "slate";
    let stepNote =
      rec.isCustomQuoteVolume
        ? `Grille sur devis > 1 200 fact./an (base ${formatEur(y1)} ${unit}/an)`
        : y1 === 0
          ? "PA gratuite maintenue sur 36 mois à tarif public constant."
          : `Abonnement annuel stable (${formatEur(y1)} ${unit}/an).`;

    if (!rec.isCustomQuoteVolume && mode === "evolution") {
      if (tier.id === "shine-free") {
        const start = rec.platform.tiers.find((t) => t.id === "shine-start");
        if (start) {
          y2 = tierEffectiveAnnual(start, input.recoversVat);
          y3 = y2;
          tierChangedInEvolution = true;
          deltaTag = `+${formatEur(y2)}/an dès An 2`;
          deltaTone = "amber";
          stepNote = `Si dépassement des 3 virements/m Free : passage sur Start (${formatEur(y2)} ${unit}/an en An 2–3).`;
        }
      } else if (tier.id === "abby-basique") {
        const nextId = input.status === "sarl_sas" || input.status === "eurl_sasu" ? "abby-plus" : "abby-start";
        const nextTier = rec.platform.tiers.find((t) => t.id === nextId);
        if (nextTier) {
          y2 = tierEffectiveAnnual(nextTier, input.recoversVat);
          y3 = y2;
          tierChangedInEvolution = true;
          deltaTag = `+${formatEur(y2)}/an si option`;
          deltaTone = "amber";
          stepNote =
            nextId === "abby-start"
              ? `PA reste à 0 €, mais ajout API URSSAF / avance SAP passe sur Start (${formatEur(y2)} ${unit}/an en An 2–3).`
              : `Ajout compte pro IBAN FR & relances passe sur Plus (${formatEur(y2)} ${unit}/an en An 2–3).`;
        }
      } else if (tier.id === "pennylane-starter") {
        const basique = rec.platform.tiers.find((t) => t.id === "pennylane-basique");
        if (basique) {
          y2 = tierEffectiveAnnual(basique, input.recoversVat);
          y3 = y2;
          tierChangedInEvolution = true;
          deltaTag = "×2 en An 2–3 si Basique";
          deltaTone = "amber";
          stepNote = `Starter (${formatEur(y1)}) exige Compte Pro Pennylane solo ; sinon bascule Basique (${formatEur(y2)} ${unit}/an en An 2–3).`;
        }
      } else if (tier.id === "qonto-basic") {
        const smart = rec.platform.tiers.find((t) => t.id === "qonto-smart");
        if (smart) {
          y2 = tierEffectiveAnnual(smart, input.recoversVat);
          y3 = y2;
          tierChangedInEvolution = true;
          deltaTag = `+${formatEur(roundMoney(y2 - y1))}/an (Smart)`;
          deltaTone = "amber";
          stepNote = `Ajout accès expert-comptable dédié & trésorerie dès Smart (${formatEur(y2)} ${unit}/an en An 2–3).`;
        }
      } else if (tier.id === "tiime-free") {
        const init = rec.platform.tiers.find((t) => t.id === "tiime-initial");
        if (init) {
          y2 = tierEffectiveAnnual(init, input.recoversVat);
          y3 = y2;
          tierChangedInEvolution = true;
          deltaTag = "0 € PA · option banque";
          deltaTone = "blue";
          stepNote = `PA reste illimitée à 0 € ; ajout compte pro Tiime passe sur Initial (${formatEur(y2)} ${unit}/an en An 2–3).`;
        }
      } else if (tier.id === "henrri-pro") {
        const exp = rec.platform.tiers.find((t) => t.id === "henrri-expert");
        if (exp) {
          y2 = tierEffectiveAnnual(exp, input.recoversVat);
          y3 = y2;
          tierChangedInEvolution = true;
          deltaTag = `+${formatEur(y2)}/an (Expert)`;
          deltaTone = "blue";
          stepNote = `Facturation reste à 0 € ; retrait mention Henrri & 5 accès sur Expert (${formatEur(y2)} ${unit}/an en An 2–3).`;
        }
      } else if (tier.id === "axonaut-1an") {
        // Official 36-month Axonaut commitment from day 1: 58.20 EUR HT/mo across ALL 3 years (-25% vs 1-year, -40% vs monthly)
        const axo3yAnnual = input.recoversVat ? roundMoney(58.2 * 12) : roundMoney(58.2 * 12 * 1.2);
        y1 = axo3yAnnual;
        y2 = axo3yAnnual;
        y3 = axo3yAnnual;
        deltaTag = "−25 % (engagement 36 mois)";
        deltaTone = "emerald";
        stepNote = `Engagement 36 mois dès le 1er jour : 58,20 € HT/m (${formatEur(axo3yAnnual)} ${unit}/an × 3 ans).`;
      } else if (tier.id === "indy-essentiel") {
        deltaTag = "0 € à tarif public constant";
        deltaTone = "emerald";
        stepNote = "PA illimitée + compte pro IBAN FR à 0 € (selon tarif public constaté, sans quota de virements).";
      }
    }

    const total3Years = roundMoney(y1 + y2 + y3);
    if (total3Years > max3YearTotal) max3YearTotal = total3Years;

    let monthlyNoCommit3YearExtra: number | null = null;
    if (
      !rec.isCustomQuoteVolume &&
      !tierChangedInEvolution &&
      tier.monthlyHtNoCommit &&
      tier.monthlyHtNoCommit > tier.monthlyHtAnnualBilling
    ) {
      const noCommit3Years = input.recoversVat
        ? roundMoney(tier.monthlyHtNoCommit * 36)
        : roundMoney(tier.monthlyHtNoCommit * 36 * 1.2);
      const diff3Years = roundMoney(noCommit3Years - total3Years);
      if (diff3Years >= 15) {
        monthlyNoCommit3YearExtra = diff3Years;
      }
    }

    const consolidationTags: string[] = [];
    if (rec.platform.paStatus === "PA_IMMATRICULEE") {
      consolidationTags.push("PA DGFiP directe");
    } else {
      consolidationTags.push(rec.platform.id === "freebe" ? "PA via Super PDP" : "PA partenaires");
    }
    if (tier.includesBankAccount) consolidationTags.push("Compte pro IBAN FR");
    if (tier.includesAccountantCollab) consolidationTags.push("Accès comptable");
    if (rec.platform.urssafIntegration && (tier.includesTaxFilings || rec.platform.id === "shine")) {
      consolidationTags.push(rec.platform.id === "abby" ? "API URSSAF & SAP" : "Suivi URSSAF");
    }
    if (tier.includesTaxFilings && (rec.platform.id === "indy" || rec.platform.id === "pennylane")) {
      consolidationTags.push("Déclarations fiscales");
    }
    if (rec.platform.id === "axonaut") {
      consolidationTags.push("CRM + Devis + Projets");
    }

    let consolidationNote: string | null = null;
    if (rec.platform.id === "axonaut") {
      consolidationNote = "Remplace CRM + devis + facturation + PA (~70–95 € HT/m séparés).";
    } else if (tier.includesTaxFilings && rec.platform.id === "indy") {
      consolidationNote = "Inclut compte pro + PA + liasse fiscale automatisée sans cabinet.";
    } else if (tier.includesBankAccount && tier.includesAccountantCollab) {
      consolidationNote = "Consolidation Compte Pro IBAN FR + PA + export comptable (évite 2 abonnements).";
    } else if (tier.includesBankAccount) {
      consolidationNote = "Inclut un compte pro IBAN FR (évite ~108–228 €/an de banque séparée).";
    } else if (rec.platform.id === "abby" && tier.includesTaxFilings) {
      consolidationNote = "Inclut télédéclaration URSSAF & Avance immédiate SAP natives.";
    }

    return {
      rank: idx + 1,
      platformId: rec.platform.id,
      platformName: rec.platform.name,
      tierName: tier.name.split(" (")[0],
      year1Cost: roundMoney(y1),
      year2Cost: roundMoney(y2),
      year3Cost: roundMoney(y3),
      total3Years,
      isCustomQuote: rec.isCustomQuoteVolume,
      deltaTag,
      deltaTone,
      stepNote,
      monthlyNoCommit3YearExtra,
      consolidationTags,
      consolidationNote,
    };
  });

  const ceiling =
    max3YearTotal === 0
      ? 300
      : max3YearTotal <= 300
        ? 360
        : max3YearTotal <= 600
          ? 750
          : max3YearTotal <= 1200
            ? 1500
            : Math.ceil(max3YearTotal / 600) * 600;

  return {
    mode,
    recoversVat: input.recoversVat,
    unitLabel: input.recoversVat ? "HT / 3 ans" : "TTC / 3 ans",
    max3YearTotal: ceiling,
    rows,
  };
}

/**
 * Generates a crisp, ready-to-send Executive Brief (email / WhatsApp / Slack) for CEOs & Accountants.
 * 100% deterministic, zero PII, exact parity with the active TCO mode, includes verification date & share URL.
 */
export function buildExecutiveMemoText(
  input: SimulationInput,
  top3: ScoredRecommendation[],
  shareUrl: string,
  migrationLine?: string | null,
  tcoMode: TcoScenarioMode = "stable",
  verifiedDateHuman = "13 décembre 2026"
): string {
  const unit = input.recoversVat ? "HT" : "TTC";
  const cal = getLegalCalendarForStatus(input.status, input.sector);
  const exposure = estimatePenaltyExposure(input.volume);
  const tco = buildTco3YearProjection(input, top3, tcoMode);
  const modeLabel =
    tcoMode === "stable"
      ? "périmètre constant"
      : "scénario ajout options / paliers 2027–2029";

  const lines: string[] = [
    `MÉMO DÉCISIONNEL FACTUR-X 2026-2027 — Baromètre Factur-X (Tarifs publics relevés le ${verifiedDateHuman})`,
    "──────────────────────────────────────────────────────────",
    `Profil : ${STATUS_LABELS[input.status]} · ${SECTOR_LABELS[input.sector]} · ${VOLUME_LABELS[input.volume]}`,
    `Options : ${input.needsBank ? "Compte pro requis" : "Banque conservée"} · ${input.hasAccountant ? "Avec expert-comptable" : "Gestion autonome"} · Base ${unit}`,
    `Échéances : Réception PA active (${cal.receptionDate}) · Émission obligatoire (${cal.emissionDate})`,
    `Exposition sans PA (CGI 1737 III) : jusqu'à ${formatEur(exposure.maxEmissionPenaltyYear)}/an (+ 500 € réception)`,
  ];

  if (migrationLine) {
    lines.push(`Audit outil actuel : ${migrationLine}`);
  }

  lines.push("", `TOP 3 RECOMMANDÉ (An 1 & TCO 3 ans — ${modeLabel}) :`);

  top3.forEach((rec, i) => {
    const row = tco.rows[i];
    const reg =
      rec.platform.paStatus === "PA_IMMATRICULEE" && rec.platform.dgfipRegistrationDate
        ? `PA DGFiP (${formatFrDate(rec.platform.dgfipRegistrationDate)})`
        : rec.platform.paStatusLabel;
    const y1Str = rec.isCustomQuoteVolume
      ? "Sur devis (> 1 200 fact./an)"
      : row && row.year1Cost === 0
        ? "0 €/an"
        : `${formatEur(row ? row.year1Cost : rec.effectiveAnnualCost)} ${unit}/an`;
    const tcoStr =
      row && !row.isCustomQuote
        ? ` · TCO 3 ans : ${formatEur(row.total3Years)} ${unit} (${row.deltaTag})`
        : "";
    lines.push(
      `#${i + 1} ${rec.platform.name} (${rec.recommendedTier.name.split(" (")[0]}) — ${y1Str}${tcoStr} | ${reg} | Score ${rec.score}/100`
    );
  });

  lines.push(
    "",
    `Lien interactif de cette simulation : ${shareUrl}`,
    `Sources : registre DGFiP impots.gouv.fr & grilles éditeurs relevées le ${verifiedDateHuman} · IntelliaCore (SIREN 943 851 030 · Décret 2017-1434 · 0 PII)`
  );

  return lines.join("\n");
}

export interface OfferMicroCopy {
  /** Concrete friction reducer replacing repetitive "Vérifié le ... Lien direct éditeur" noise */
  frictionReducer: string;
  /** Optional honest factual consolidation badge (e.g. Axonaut all-in-one CRM + Devis + Facturation + PA) */
  consolidationBadge: string | null;
  /** Conversion-sharpened CTA label (short enough to stay single-line at 390px) */
  ctaDesktop: string;
  ctaMobile: string;
}

export function getOfferMicroCopy(
  rec: ScoredRecommendation,
  recoversVat: boolean,
  isTop1: boolean,
  status?: LegalStatus
): OfferMicroCopy {
  const id = rec.platform.id;
  const tierId = rec.recommendedTier.id;
  const name = rec.platform.name;
  const cost = rec.effectiveAnnualCost;
  const unit = recoversVat ? "HT" : "TTC";

  let frictionReducer = "PA conforme Factur-X · sans engagement annuel requis";
  let consolidationBadge: string | null = null;

  switch (id) {
    case "abby":
      frictionReducer =
        cost === 0
          ? "0 € sans CB · PA DGFiP · Compte pro dès 9–15 € HT/m"
          : "PA DGFiP + API URSSAF · remise annuelle jusqu'à -20 %";
      break;
    case "axonaut":
      consolidationBadge = "Tout-en-un : CRM + Devis + Facturation + PA · remplace ~80 €/m d'outils";
      frictionReducer = "Essai gratuit 15 jours · sans CB · −25 % en engagement 3 ans";
      break;
    case "tiime":
      frictionReducer =
        cost === 0
          ? "0 € sans CB · PA DGFiP illimitée · 3 000+ cabinets"
          : "Essai gratuit 60 jours · IBAN FR + synchro comptable";
      break;
    case "indy":
      frictionReducer =
        cost === 0
          ? "0 € sans CB · PA DGFiP + compte pro IBAN FR inclus"
          : "Sans engagement disponible · déclarations fiscales auto";
      break;
    case "qonto":
      if (tierId === "qonto-facturation-free" || cost === 0) {
        frictionReducer = "0 € sans CB · PA DGFiP sans ouvrir de compte bancaire";
      } else if (tierId === "qonto-basic") {
        frictionReducer = "Essai gratuit 30 jours · Compte pro IBAN FR + PA DGFiP";
      } else if (tierId === "qonto-smart") {
        frictionReducer = "Essai gratuit 30 jours · Compte pro + accès comptable + PA";
      } else {
        frictionReducer = "Essai gratuit 30 jours · Compte pro équipe + cartes + PA";
      }
      break;
    case "shine":
      frictionReducer =
        cost === 0
          ? "Compte pro 0 € + PA DGFiP · ouverture en 10 min"
          : "Sans engagement dispo · dépôt chèques & espèces";
      break;
    case "pennylane":
      frictionReducer = rec.isCustomQuoteVolume
        ? "PA DGFiP · grille volume PME sur devis (> 1 200 fact./an)"
        : "PA DGFiP · synchro temps réel 3 000+ cabinets comptables";
      break;
    case "freebe":
      frictionReducer = "Essai gratuit 30 jours sans CB · URSSAF + suivi TJM";
      break;
    case "henrri":
      frictionReducer = "0 € illimité · gardez votre banque actuelle";
      break;
  }

  let ctaDesktop: string;
  let ctaMobile: string;

  if (id === "axonaut") {
    ctaDesktop = "Essai gratuit 15j Axonaut\u00a0→";
    ctaMobile = "Essai 15j Axonaut\u00a0→";
  } else if (id === "abby" && cost === 0) {
    const isMicro = !status || status === "micro";
    ctaDesktop = isTop1
      ? isMicro
        ? "Ouvrir Abby gratuit (0 € · URSSAF)\u00a0→"
        : "Ouvrir Abby gratuit (0 € · PA)\u00a0→"
      : "Ouvrir Abby · 0 €\u00a0→";
    ctaMobile = "Ouvrir Abby · 0 €\u00a0→";
  } else if (id === "qonto" && cost === 0) {
    ctaDesktop = isTop1 ? "Ouvrir Qonto Facturation · 0 €\u00a0→" : "Qonto PA · 0 €\u00a0→";
    ctaMobile = "Qonto PA · 0 €\u00a0→";
  } else if (id === "qonto" && cost > 0) {
    const tierShort = rec.recommendedTier.name.split(" (")[0];
    ctaDesktop = isTop1 ? `Essayer Qonto ${tierShort} (30j offerts)\u00a0→` : `Essayer Qonto (30j)\u00a0→`;
    ctaMobile = "Essayer Qonto (30j)\u00a0→";
  } else if (rec.isCustomQuoteVolume) {
    ctaDesktop = isTop1 ? `Demander le tarif volume ${name}\u00a0→` : `Tarif volume ${name}\u00a0→`;
    ctaMobile = `Tarif volume\u00a0→`;
  } else if (cost === 0) {
    ctaDesktop = isTop1 ? `Démarrer sur ${name} · 0 €\u00a0→` : `Essayer ${name} · 0 €\u00a0→`;
    ctaMobile = `Démarrer ${name} · 0 €\u00a0→`;
  } else {
    ctaDesktop = isTop1 ? `Activer ma PA sur ${name}\u00a0→` : `Choisir ${name}\u00a0→`;
    ctaMobile = `Choisir ${name}\u00a0→`;
  }

  return { frictionReducer, consolidationBadge, ctaDesktop, ctaMobile };
}

export function formatFrDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}
