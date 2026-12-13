import {
  PLATFORMS,
  type InvoiceVolume,
  type LegalStatus,
  type Platform,
  type PricingTier,
  type SectorId,
} from "../data/platforms.ts";
import { SITE } from "../config/site.ts";

export interface SimulationInput {
  status: LegalStatus;
  sector: SectorId;
  volume: InvoiceVolume;
  needsBank: boolean;
  hasAccountant: boolean;
}

export interface ScoredRecommendation {
  platform: Platform;
  recommendedTier: PricingTier;
  score: number; // 0..100
  annualCostTtc: number;
  annualCostHt: number;
  monthlyCostHt: number;
  volumeCapNote: string | null;
  fitReasons: string[];
  tradeoffs: string[];
  badgeLabel: string;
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

export const DEFAULT_SIMULATION: SimulationInput = {
  status: "micro",
  sector: "btp",
  volume: "1-10",
  needsBank: false,
  hasAccountant: false,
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
  immo_lmnp: "Immobilier, LMNP & SCI",
  archi_inge: "Architecture & Ingénierie",
};

export const VOLUME_LABELS: Record<InvoiceVolume, string> = {
  "1-10": "1 à 10 factures / mois",
  "11-50": "11 à 50 factures / mois",
  "50+": "Plus de 50 factures / mois",
};

export function selectBestTier(platform: Platform, input: SimulationInput): PricingTier | null {
  const statusTiers = platform.tiers.filter((t) =>
    t.applicableStatuses.includes(input.status)
  );
  if (statusTiers.length === 0) return null;

  // Special case: Indy Autonomie EI/BNC/LMNP when user operates without an external accountant
  if (platform.id === "indy" && !input.hasAccountant) {
    if (input.sector === "immo_lmnp" && input.status === "ei") {
      const lmnp = statusTiers.find((t) => t.id === "indy-autonomie-lmnp");
      if (lmnp) return lmnp;
    }
    if ((input.status === "ei" || input.status === "liberal") && input.volume !== "1-10") {
      const eiAuto = statusTiers.find((t) => t.id === "indy-autonomie-ei");
      if (eiAuto) return eiAuto;
    }
  }

  let candidates = statusTiers;

  if (input.needsBank) {
    const withBank = candidates.filter((t) => t.includesBankAccount);
    if (withBank.length > 0) candidates = withBank;
  }

  if (input.volume === "50+") {
    const highVol = candidates.filter((t) => t.supportsHighVolume);
    if (highVol.length > 0) candidates = highVol;
  }

  if (input.status === "sarl_sas") {
    const team = candidates.filter((t) => t.supportsMultiUser);
    if (team.length > 0) candidates = team;
  }

  // Apply accountant collaboration filter across ALL volumes when user has an accountant
  if (input.hasAccountant) {
    const withEc = candidates.filter((t) => t.includesAccountantCollab);
    if (withEc.length > 0) candidates = withEc;
  }

  // For medium volume, avoid severely restricted Free tier on Shine (3 transfers/mo, limited clients)
  if (input.volume === "11-50" && platform.id === "shine") {
    const paid = candidates.filter((t) => t.annualHt > 0);
    if (paid.length > 0) candidates = paid;
  }

  const sorted = [...candidates].sort((a, b) => a.annualTtc - b.annualTtc);
  return sorted[0] ?? statusTiers[0];
}

/**
 * Transparent 100-point scoring formula (strictly aligned with /methodologie):
 *  1. Sector affinity: 0..30 pts (affinity 1..10 × 3)
 *  2. Bank account match: 0..18 pts
 *  3. Accountant ecosystem OR Accounting autonomy: 0..18 pts (strictly gated on selected tier capability)
 *  4. Official DGFiP PA status: 14 pts (PA directe) vs 8 pts (Solution Compatible)
 *  5. Volume & operational depth fit: 0..10 pts (capped strictly at 10)
 *  6. Real Annual TTC Cost efficiency: 0..10 pts
 * Total strictly bounded in [0, 100], ZERO undocumented adjustments, ZERO affiliate bias.
 */
export function scorePlatform(platform: Platform, input: SimulationInput): ScoredRecommendation | null {
  if (!platform.supportedStatuses.includes(input.status)) {
    return null;
  }

  const tier = selectBestTier(platform, input);
  if (!tier) return null;

  let rawScore = 0;

  // 1. Sector affinity (0..30 pts)
  rawScore += (platform.sectorAffinities[input.sector] ?? 6) * 3.0;

  // 2. Bank account match (0..18 pts)
  if (input.needsBank) {
    rawScore += tier.includesBankAccount ? 18 : 2;
  } else {
    rawScore += !platform.bankAccountRequiredForPaidStart || tier.annualTtc === 0 ? 15 : 9;
  }

  // 3. Accountant collaboration vs Accounting autonomy (0..18 pts)
  if (input.hasAccountant) {
    if (tier.includesAccountantCollab) {
      rawScore += Math.min(18, platform.accountantEcosystemScore * 1.6 + 2);
    } else {
      // Selected tier does NOT include accountant access -> heavily reduced score
      rawScore += 3;
    }
  } else {
    const urssafBonus = input.status === "micro" && platform.urssafIntegration ? 3 : 0;
    rawScore += Math.min(18, platform.accountingAutonomyScore * 1.5 + urssafBonus);
  }

  // 4. Official DGFiP PA status (14 pts direct PA vs 8 pts Solution Compatible)
  rawScore += platform.paStatus === "PA_IMMATRICULEE" ? 14 : 8;

  // 5. Volume & operational depth fit (strictly 0..10 pts)
  let volumePts = 0;
  if (input.volume === "50+") {
    volumePts = platform.invoicingDepthScore * 0.7 + (tier.supportsHighVolume ? 3 : 0);
    // Slight caution when tier carries a 1 200 invoices/year cap and user selected 50+/mo
    if (tier.maxInvoicesYear && tier.maxInvoicesYear <= 1200) {
      volumePts -= 1.5;
    }
  } else if (input.volume === "11-50") {
    volumePts = platform.invoicingDepthScore * 0.7 + (tier.includesAutoReminders ? 3 : 1);
  } else {
    volumePts = platform.freeTierAvailable ? 9 : 6;
  }
  rawScore += Math.max(0, Math.min(10, volumePts));

  // 6. Real Annual TTC Cost efficiency (0..10 pts)
  if (tier.annualTtc === 0) {
    rawScore += 10;
  } else if (tier.annualTtc <= 160) {
    rawScore += 8.5;
  } else if (tier.annualTtc <= 350) {
    rawScore += 6.5;
  } else if (tier.annualTtc <= 720) {
    rawScore += 4.5;
  } else {
    rawScore += 1.5;
  }

  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  const volumeCapNote = tier.maxInvoicesYear
    ? `Jusqu'à ${tier.maxInvoicesYear.toLocaleString("fr-FR")} factures/an incluses`
    : null;

  const fitReasons: string[] = [];
  if (platform.paStatus === "PA_IMMATRICULEE" && platform.dgfipRegistrationDate) {
    fitReasons.push(
      `Plateforme Agréée DGFiP immatriculée (${formatFrDate(platform.dgfipRegistrationDate)}).`
    );
  } else if (platform.partnerPaNote) {
    fitReasons.push(`Solution Compatible : ${platform.partnerPaNote}.`);
  }

  if (tier.annualTtc === 0) {
    fitReasons.push(`Formule ${tier.name} à 0 € TTC/an vérifiée sur le site éditeur.`);
  } else {
    const monthlyText = tier.publishedTtc
      ? `${formatEur(tier.annualTtc / 12)} TTC/mois`
      : `${formatEur(tier.monthlyHtAnnualBilling)} HT/mois`;
    fitReasons.push(
      `Formule ${tier.name} (${formatEur(tier.annualTtc)} TTC/an, soit ${monthlyText}).`
    );
  }

  if (input.needsBank && tier.includesBankAccount) {
    fitReasons.push("Compte pro IBAN français + carte directement intégré dans la formule.");
  } else if (input.hasAccountant && tier.includesAccountantCollab && platform.accountantEcosystemScore >= 8) {
    fitReasons.push("Accès expert-comptable inclus dans la formule recommandée.");
  } else if (!input.hasAccountant && platform.accountingAutonomyScore >= 8) {
    fitReasons.push("Forte autonomie comptable et fiscale (déclarations & suivi seuils).");
  }

  const tradeoffs = [...platform.limitations.slice(0, 2)];
  if (input.needsBank && !tier.includesBankAccount) {
    tradeoffs.unshift("Aucun compte bancaire pro intégré : nécessite de garder votre banque actuelle.");
  }
  if (input.hasAccountant && !tier.includesAccountantCollab) {
    tradeoffs.unshift("La formule retenue n'inclut pas d'accès expert-comptable dédié.");
  }
  if (input.volume === "50+" && tier.maxInvoicesYear) {
    tradeoffs.unshift(
      `Tarif valable jusqu'à ${tier.maxInvoicesYear.toLocaleString("fr-FR")} factures/an (au-delà, devis volume requis).`
    );
  }

  let badgeLabel = "Recommandé";
  if (tier.annualTtc === 0 && platform.paStatus === "PA_IMMATRICULEE") {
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

  // Documented deterministic tie-breakers (aligned with /methodologie):
  // 1. Score desc -> 2. Real Annual TTC Cost asc -> 3. Direct PA before SC -> 4. Name asc
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.annualCostTtc !== b.annualCostTtc) return a.annualCostTtc - b.annualCostTtc;
    if (a.platform.paStatus !== b.platform.paStatus) {
      return a.platform.paStatus === "PA_IMMATRICULEE" ? -1 : 1;
    }
    return a.platform.name.localeCompare(b.platform.name, "fr");
  });

  return results.slice(0, limit);
}

export function getLegalCalendarForStatus(status: LegalStatus, sector?: SectorId): LegalCalendarInfo {
  const statusLabel = STATUS_LABELS[status];
  const baseSanction = SITE.legalCalendar.sanctionsSummary;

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
      receptionDate: "1er septembre 2026 (déjà en vigueur)",
      receptionActive: true,
      emissionDate: "1er septembre 2027 (hors actes médicaux exonérés art. 261-4-1° CGI)",
      eReportingScope:
        "Les prestations de soins à la personne exonérées de TVA (art. 261-4-1° CGI) sont hors champ e-invoicing/e-reporting. En revanche, dès que vous percevez des rétrocessions taxables, ventes de matériel, formations ou expertises assujetties, l'obligation s'applique — et la réception des factures fournisseurs via PA reste requise pour les assujettis.",
      specificAlert:
        "Point réglementaire Santé : vérifiez auprès de votre comptable si vous êtes « assujetti exonéré » intégral ou « assujetti partiel » (revente de produits, expertises, location de cabinet équipé).",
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
        "Même en franchise en base de TVA (TVA non applicable, art. 293 B du CGI), vous êtes assujetti à la TVA : vous devez déjà pouvoir recevoir des e-factures depuis le 1er sept. 2026 et devrez émettre en Factur-X (B2B France) + transmettre votre e-reporting (ventes B2C / international) dès le 1er sept. 2027.",
      specificAlert:
        "Idée reçue fréquente : la franchise en base de TVA ne dispense PAS de la réforme Factur-X 2027. Une PA gratuite (0 €) suffit pour se mettre en conformité immédiatement.",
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

export function formatFrDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}
