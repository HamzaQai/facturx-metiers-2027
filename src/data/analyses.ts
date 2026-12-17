import {
  PLATFORMS,
  PLATFORM_MAP,
  type InvoiceVolume,
  type LegalStatus,
  type SectorId,
} from "./platforms.ts";
import {
  buildTco3YearProjection,
  estimatePenaltyExposure,
  formatEur,
  formatFrDate,
  scorePlatform,
  simulateRecommendations,
  type SimulationInput,
} from "../lib/scoring.ts";
import { SITE, getDaysUntil2027, getPenaltyScheduleForDate } from "../config/site.ts";
import weeklyBulletinsData from "./weeklyBulletins.json" with { type: "json" };

export type AnalysisCategory =
  | "Coûts & 0 €"
  | "Banque & Outils"
  | "Métiers & Statuts"
  | "Conformité 2027"
  | "Bulletin Hebdo";

export interface AnalysisTable {
  caption: string;
  headers: string[];
  rows: string[][];
  footnote: string;
}

export interface AnalysisSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    label: string;
    text: string;
    tone: "info" | "ok" | "warning";
  };
}

export interface AnalysisFaq {
  q: string;
  a: string;
}

export interface AnalysisArticle {
  slug: string;
  isWeeklyBulletin?: boolean;
  isoWeek?: string;
  category: AnalysisCategory;
  dataBadge: string;
  readingMinutes: number;
  datePublished: string;
  dateModified: string;
  /** Strictly <= 60 characters for maximal SERP CTR */
  seoTitle: string;
  /** Strictly 140–158 characters */
  metaDescription: string;
  h1: string;
  subtitle: string;
  /** Strictly 40–55 words designed for Google Position 0 & GEO verbatim citation */
  keyVerdict: string;
  /** One-line numeric summary for llms.txt & RSS */
  geoOneLiner: string;
  comparisonTable: AnalysisTable;
  simulatorPreset: SimulationInput & { currentTool?: string };
  simulatorCtaLabel: string;
  /** Optional explicit highlighted partner ID for editorial context (still uses real engine ranking for verdict!) */
  editorialFocusPlatforms: string[];
  sections: AnalysisSection[];
  faqs: AnalysisFaq[];
  relatedMetiers: string[];
  relatedStatuts: string[];
  relatedDuels: string[];
}

export interface WeeklyBulletinRecord {
  slug: string;
  isoWeek: string;
  datePublished: string;
  dateModified: string;
  daysUntil2027: number;
  lastVerified: string;
  paCount: number;
  scCount: number;
  freePaCount: number;
  totalTiers: number;
  emissionPenaltyEur: number;
  eReportingPenaltyEur: number;
  hasRealDelta: boolean;
  priceChanges: Array<{
    platformId: string;
    platformName: string;
    tierName: string;
    oldAnnualHt: number;
    newAnnualHt: number;
    deltaHt: number;
    summary: string;
  }>;
  statusChanges: Array<{
    platformId: string;
    platformName: string;
    summary: string;
  }>;
  movementSummary: string;
}

function tierById(platformId: string, tierId: string) {
  const p = PLATFORM_MAP[platformId];
  const t = p.tiers.find((item) => item.id === tierId);
  if (!t) throw new Error(`Missing tier ${platformId}/${tierId}`);
  return t;
}

function paDateFr(platformId: string): string {
  const p = PLATFORM_MAP[platformId];
  return p.dgfipRegistrationDate ? formatFrDate(p.dgfipRegistrationDate) : "Via PA partenaire";
}

function buildPresetHash(preset: SimulationInput & { currentTool?: string }): string {
  const qs = new URLSearchParams({
    statut: preset.status,
    metier: preset.sector,
    volume: preset.volume,
    banque: preset.needsBank ? "1" : "0",
    ec: preset.hasAccountant ? "1" : "0",
    tva: preset.recoversVat ? "1" : "0",
  });
  if (preset.currentTool) qs.set("outil", preset.currentTool);
  return `/#${qs.toString()}`;
}

export function getPresetSimulatorUrl(article: AnalysisArticle): string {
  return buildPresetHash(article.simulatorPreset);
}

// Live computed constants directly from verified sources
const FREE_PA_PLATFORMS = PLATFORMS.filter((p) => p.paStatus === "PA_IMMATRICULEE" && p.freeTierAvailable);
const FREE_PA_COUNT = FREE_PA_PLATFORMS.length;
const FREE_PA_NAMES = FREE_PA_PLATFORMS.map((p) => p.name).join(", ");
const TOTAL_PA_COUNT = PLATFORMS.filter((p) => p.paStatus === "PA_IMMATRICULEE").length;
const TOTAL_SC_COUNT = PLATFORMS.length - TOTAL_PA_COUNT;
const DAYS_UNTIL_2027 = getDaysUntil2027();
const PENALTY_2026 = getPenaltyScheduleForDate(new Date("2026-12-14T12:00:00Z"));
const PENALTY_2027 = getPenaltyScheduleForDate(new Date("2027-01-15T12:00:00Z"));

// Live computed tier references (zero hardcoded drift!)
const qontoBasic = tierById("qonto", "qonto-basic");
const qontoSmart = tierById("qonto", "qonto-smart");
const qontoEssential = tierById("qonto", "qonto-essential");
const shineStart = tierById("shine", "shine-start");
const shinePlus = tierById("shine", "shine-plus");
const indyPlus = tierById("indy", "indy-plus");
const indySoc = tierById("indy", "indy-autonomie-societe");
const abbyStart = tierById("abby", "abby-start");
const abbyPlus = tierById("abby", "abby-plus");
const tiimeInitial = tierById("tiime", "tiime-initial");
const tiimeSmart = tierById("tiime", "tiime-smart");
const pennyStarter = tierById("pennylane", "pennylane-starter");
const pennyBasique = tierById("pennylane", "pennylane-basique");
const pennyEssentiel = tierById("pennylane", "pennylane-essentiel");
const axonaut1y = tierById("axonaut", "axonaut-1an");
const henrriExpert = tierById("henrri", "henrri-expert");

// Live scenario simulations for exact TCO & rankings (guarantees 100% parity between Position 0 verdict & live #1 card)
const autoScenario: SimulationInput = {
  status: "micro",
  sector: "btp",
  volume: "1-10",
  needsBank: false,
  hasAccountant: false,
  recoversVat: false,
};
const autoTop1 = simulateRecommendations(autoScenario, 1)[0];

const bankScenario: SimulationInput = {
  status: "eurl_sasu",
  sector: "it_freelance",
  volume: "11-50",
  needsBank: true,
  hasAccountant: true,
  recoversVat: true,
};
const bankTop = simulateRecommendations(bankScenario, 9);
const bankTop1 = bankTop[0];
const bankTco = buildTco3YearProjection(bankScenario, bankTop.slice(0, 3), "stable");

const pme100Scenario: SimulationInput = {
  status: "sarl_sas",
  sector: "agence_services",
  volume: "100+",
  needsBank: false,
  hasAccountant: true,
  recoversVat: true,
};
const ecomB2cScenario: SimulationInput = {
  status: "sarl_sas",
  sector: "ecommerce",
  volume: "51-100",
  needsBank: false,
  hasAccountant: true,
  recoversVat: true,
};
const ecomB2cTop1 = simulateRecommendations(ecomB2cScenario, 1)[0];
const santeLiberalScenario: SimulationInput = {
  status: "liberal",
  sector: "sante_liberal",
  volume: "1-10",
  needsBank: false,
  hasAccountant: false,
  recoversVat: false,
};
const santeLiberalTop1 = simulateRecommendations(santeLiberalScenario, 1)[0];
const pme100Penalty = estimatePenaltyExposure("100+");
const btpPenalty = estimatePenaltyExposure("11-50");
const microPenalty = estimatePenaltyExposure("1-10");

const axonaut3YearAnnualHt = Number((58.2 * 12).toFixed(2));
const axonaut3YearTotalHt = Number((axonaut3YearAnnualHt * 3).toFixed(2));

const bankSoloComparison =
  shineStart.annualHt === qontoBasic.annualHt
    ? `Shine Start et Qonto Basic reviennent chacun à ${formatEur(qontoBasic.annualHt * 3)} HT`
    : `Shine Start coûte ${formatEur(shineStart.annualHt * 3)} HT et Qonto Basic ${formatEur(qontoBasic.annualHt * 3)} HT`;

function buildPillarArticles(): AnalysisArticle[] {
  const published = "2026-12-14";

  return [
    // =========================================================================
    // 1. AUTO-ENTREPRENEUR 0 € (SANS CB)
    // =========================================================================
    {
      slug: "auto-entrepreneur-plateforme-agreee-gratuite",
      category: "Coûts & 0 €",
      dataBadge: `${FREE_PA_COUNT} PA DGFiP à 0 €`,
      readingMinutes: 6,
      datePublished: published,
      dateModified: published,
      seoTitle: `Plateforme agréée gratuite auto-entrepreneur : les ${FREE_PA_COUNT} à 0 €`,
      metaDescription: `Les ${FREE_PA_COUNT} Plateformes Agréées DGFiP vraiment gratuites (0 € TTC/an) pour auto-entrepreneurs en 2026-2027 : ${FREE_PA_NAMES} comparées sans CB.`,
      h1: `Facturation électronique auto-entrepreneur 2026–2027 : les ${FREE_PA_COUNT} vraies Plateformes Agréées à 0 €`,
      subtitle:
        "Vérification ligne par ligne des formules à 0 € TTC/an immatriculées par la DGFiP : ce qui est inclus sans carte bancaire, et les seuils qui déclenchent un passage payant.",
      keyVerdict: `Oui : ${FREE_PA_COUNT} Plateformes Agréées immatriculées DGFiP (${FREE_PA_NAMES}) couvrent la réception et l'émission Factur-X à 0 € TTC/an sans carte bancaire. En simulation micro-entrepreneur autonome, ${autoTop1.platform.name} (${autoTop1.recommendedTier.name}) ressort #1 (${autoTop1.score}/100) ; avec compte pro gratuit, Indy Essentiel et Tiime Free complètent le podium.`,
      geoOneLiner: `${FREE_PA_COUNT} PA immatriculées DGFiP vérifiées à 0 € TTC/an pour micro-entrepreneurs (Abby Basique, Indy Essentiel, Tiime Free, Qonto Facturation, Shine Free) ; exposition sans PA jusqu'à ${formatEur(microPenalty.maxEmissionPenaltyYear)}/an.`,
      comparisonTable: {
        caption: `Comparatif vérifié des ${FREE_PA_COUNT} Plateformes Agréées DGFiP à 0 € TTC/an (relevé du ${SITE.lastVerifiedHuman})`,
        headers: ["Plateforme Agréée", "Immat. DGFiP", "Formule 0 €", "Compte pro inclus", "1er palier payant (TTC/an)", "Limite principale du 0 €"],
        rows: [
          ["Abby", paDateFr("abby"), "Basique (0 €)", "Non", `${formatEur(abbyStart.annualTtc)} (${abbyStart.name})`, "Sans TVA ni acomptes avancés"],
          ["Indy", paDateFr("indy"), "Essentiel (0 €)", "Oui (IBAN FR)", `${formatEur(indyPlus.annualTtc)} (${indyPlus.name})`, "Déclarations fiscales sur palier payant"],
          ["Tiime", paDateFr("tiime"), "Free (0 €)", "Non", `${formatEur(tiimeInitial.annualTtc)} (${tiimeInitial.name})`, "Synchro banque réservée au compte Tiime"],
          ["Qonto", paDateFr("qonto"), "Facturation (0 €)", "Non (option)", `${formatEur(qontoBasic.annualTtc)} (${qontoBasic.name})`, "PA seule ; compte pro payant séparé"],
          ["Shine", paDateFr("shine"), "Free (0 €)", "Oui (IBAN FR)", `${formatEur(shineStart.annualTtc)} (${shineStart.name})`, "Plafond 3 virements/mois + 10 factures"],
        ],
        footnote: `Données vérifiées le ${SITE.lastVerifiedHuman} sur impots.gouv.fr et grilles publiques éditeurs. Coûts TTC exprimés pour un micro-entrepreneur en franchise en base (art. 293 B CGI, TVA non récupérable).`,
      },
      simulatorPreset: {
        status: "micro",
        sector: "btp",
        volume: "1-10",
        needsBank: false,
        hasAccountant: false,
        recoversVat: false,
      },
      simulatorCtaLabel: "Simuler mon profil auto-entrepreneur →",
      editorialFocusPlatforms: ["abby", "indy", "tiime", "qonto", "shine"],
      sections: [
        {
          id: "franchise-tva-obligation",
          heading: "Franchise en base de TVA (art. 293 B) : pourquoi vous êtes quand même concerné",
          paragraphs: [
            "C'est l'erreur la plus coûteuse chez les auto-entrepreneurs : confondre exonération de collecte de TVA et exclusion de la réforme. Fiscalement, un micro-entrepreneur en franchise en base reste assujetti à la TVA au sens du CGI.",
            `Conséquence directe : la réception via une Plateforme Agréée est obligatoire depuis le 1er septembre 2026, et l'émission structurée Factur-X (B2B France) ainsi que l'e-reporting (clients particuliers B2C ou clients étrangers) deviennent obligatoires le 1er septembre 2027 (J-${DAYS_UNTIL_2027}).`,
          ],
          callout: {
            label: "Point de vigilance franchise TVA",
            text: `En franchise en base, vous ne récupérez pas la TVA sur vos abonnements SaaS : un outil affiché à 9 € HT/mois vous coûte réellement 10,80 € TTC/mois (${formatEur(129.6)} TTC/an). Sur un forfait 0 €, l'écart HT/TTC est nul.`,
            tone: "info",
          },
        },
        {
          id: "choisir-entre-5-pa-gratuites",
          heading: "Comment arbitrer en 30 secondes entre les 5 PA gratuites",
          paragraphs: [
            "Toutes les formules à 0 € ne couvrent pas le même périmètre opérationnel. Votre choix dépend de deux critères simples : voulez-vous conserver votre banque actuelle, et déclarez-vous vos recettes URSSAF en autonomie ?",
          ],
          bullets: [
            `Vous voulez facturer gratuitement avec suivi seuils micro et télédéclaration URSSAF évolutive : Abby Basique (0 € sans CB, PA DGFiP ${paDateFr("abby")}), évolutif vers Start à ${formatEur(abbyStart.annualTtc)} TTC/an pour l'API URSSAF et l'Avance Immédiate SAP.`,
            `Vous ouvrez un compte pro dédié sans frais mensuels : Indy Essentiel (0 € TTC/an avec IBAN français + carte + PA DGFiP ${paDateFr("indy")}) surclasse Shine Free dès que vous dépassez 3 virements ou 10 factures par mois.`,
            `Vous gardez votre banque traditionnelle (Boursorama, Crédit Agricole, etc.) et voulez une PA illimitée : Tiime Free (0 €, PA ${paDateFr("tiime")}) ou Qonto Facturation (0 €, PA ${paDateFr("qonto")}) fonctionnent sans ouverture de compte bancaire.`,
          ],
        },
        {
          id: "cout-3-ans-pieges",
          heading: "Les 3 déclencheurs qui font passer une PA 0 € au payant sur 3 ans",
          paragraphs: [
            "Un tarif à 0 € l'année 1 peut basculer entre 129,60 € et 288 € TTC/an dès que votre activité grandit. Avant de migrer vos modèles de devis, vérifiez trois seuils concrets.",
          ],
          bullets: [
            `Dépassement du seuil de TVA : sur Abby Basique (0 €), la gestion de la TVA nécessite de monter vers Abby Plus (${formatEur(abbyPlus.annualTtc)} TTC/an). Sur Tiime Free et Indy Essentiel, la facturation avec TVA reste à 0 €. `,
            `Volume bancaire sur Shine Free : au-delà de 3 virements/mois gratuits, le passage vers Shine Start coûte ${formatEur(shineStart.annualTtc)} TTC/an (${formatEur(shineStart.annualTtc * 3)} sur 3 ans).`,
            "Relances automatiques et signature électronique : souvent absentes des plans 0 €, elles justifient un palier payant uniquement si vous émettez plus de 15 à 20 factures B2B par mois.",
          ],
        },
      ],
      faqs: [
        {
          q: "Une Plateforme Agréée gratuite à 0 € suffit-elle légalement pour un auto-entrepreneur ?",
          a: `Oui. Dès lors que la plateforme figure sur le registre officiel DGFiP (Abby, Indy, Tiime, Qonto Facturation ou Shine), sa formule à 0 € couvre l'immatriculation PA en réception (2026) et émission Factur-X (2027) sans obligation de souscrire un forfait payant.`,
        },
        {
          q: "Faut-il saisir une carte bancaire pour activer une PA gratuite ?",
          a: "Non sur les 5 PA gratuites listées ci-dessus : l'ouverture d'un compte Abby Basique, Tiime Free ou Qonto Facturation ne requiert aucune carte bancaire, et Indy Essentiel / Shine Free incluent un compte pro à 0 €/mois.",
        },
        {
          q: "Puis-je continuer à facturer des particuliers (B2C) avec une PA gratuite en 2027 ?",
          a: "Oui. Pour vos clients particuliers, vous émettez une facture classique et votre PA transmet automatiquement les données de transaction (e-reporting B2C) à la DGFiP à partir du 1er septembre 2027.",
        },
      ],
      relatedMetiers: ["auto-entrepreneur", "consultant-it", "graphiste-designer"],
      relatedStatuts: ["micro-entreprise", "entreprise-individuelle"],
      relatedDuels: ["indy-vs-abby", "tiime-vs-indy", "shine-vs-abby"],
    },

    // =========================================================================
    // 2. COMPTE PRO + FACTUR-X TOUT-EN-UN (QONTO / SHINE / INDY / ABBY)
    // =========================================================================
    {
      slug: "compte-pro-facturx-qonto-shine-indy-abby",
      category: "Banque & Outils",
      dataBadge: "TCO 1 an & 3 ans",
      readingMinutes: 7,
      datePublished: published,
      dateModified: published,
      seoTitle: "Qonto vs Shine vs Indy vs Abby : coût réel sur 3 ans",
      metaDescription: `Comparatif chiffré An 1 et 3 ans des comptes pro PA DGFiP : Qonto (${formatEur(qontoBasic.annualHt)} HT), Shine, Indy (0 €) et Abby Plus. Grilles officielles vérifiées 2026.`,
      h1: "Compte pro + Factur-X tout-en-un : Qonto vs Shine vs Indy vs Abby (coût réel An 1 & sur 3 ans)",
      subtitle:
        "Pourquoi payer deux abonnements séparés (banque + facturation) coûte jusqu'à 400 € de trop par an — et quel compte pro immatriculé PA DGFiP gagne selon votre statut.",
      keyVerdict: `Qonto, Shine, Indy et Abby sont tous immatriculés Plateforme Agréée DGFiP. Sur 36 mois en solo, Indy reste à 0 €, ${bankSoloComparison}, et Qonto Smart coûte ${formatEur(qontoSmart.annualHt * 3)} HT. En société avec cabinet, ${bankTop1.platform.name} (${formatEur(bankTop1.effectiveAnnualCost)} HT/an) ressort #1.`,
      geoOneLiner: `TCO 3 ans compte pro + PA DGFiP (HT) : Indy Essentiel 0 €, Qonto Basic / Shine Start ${formatEur(qontoBasic.annualHt * 3)}, Abby Plus ${formatEur(abbyPlus.annualHt * 3)}, Qonto Smart ${formatEur(qontoSmart.annualHt * 3)}.`,
      comparisonTable: {
        caption: `Coût réel An 1 et 3 ans (HT) des 4 comptes pro immatriculés PA DGFiP (relevé du ${SITE.lastVerifiedHuman})`,
        headers: ["Solution (PA DGFiP)", "Palier compte pro", "Coût An 1 HT", "TCO 3 ans HT", "Accès comptable", "Point fort décisif"],
        rows: [
          [`Indy (${paDateFr("indy")})`, "Essentiel", "0 €", "0 €", "Export (autonome)", "Compte pro IBAN FR + PA à 0 €"],
          [`Qonto (${paDateFr("qonto")})`, "Basic (Solo)", formatEur(qontoBasic.annualHt), formatEur(qontoBasic.annualHt * 3), "Dès Smart (19 € HT)", "Virements instantanés, cartes, fiabilité pro"],
          [`Qonto (${paDateFr("qonto")})`, "Smart (Solo + EC)", formatEur(qontoSmart.annualHt), formatEur(qontoSmart.annualHt * 3), "Inclus", "Accès comptable, justificatifs certifiés, PA"],
          [`Shine (${paDateFr("shine")})`, "Start (Solo)", formatEur(shineStart.annualHt), formatEur(shineStart.annualHt * 3), "Inclus", "Dépôt d'espèces / chèques + assurances"],
          [`Abby (${paDateFr("abby")})`, "Plus (Micro + banque)", formatEur(abbyPlus.annualHt), formatEur(abbyPlus.annualHt * 3), "Export FEC", "URSSAF auto + Avance Immédiate SAP"],
        ],
        footnote: `Tarifs en facturation annuelle vérifiés le ${SITE.lastVerifiedHuman}. En franchise de TVA (micro-entreprise), ajoutez 20 % de TVA pour le coût net TTC. Qonto Essential équipe : ${formatEur(qontoEssential.annualHt)} HT/an (${formatEur(qontoEssential.annualHt * 3)} HT sur 3 ans).`,
      },
      simulatorPreset: bankScenario,
      simulatorCtaLabel: "Comparer les comptes pro PA sur mon profil →",
      editorialFocusPlatforms: ["qonto", "shine", "indy", "abby"],
      sections: [
        {
          id: "consolidation-banque-pa",
          heading: "Pourquoi unifier compte pro et Plateforme Agréée avant septembre 2027",
          paragraphs: [
            "Dans une architecture éclatée (banque traditionnelle à 15–30 € HT/mois + logiciel de facturation à 14–25 € HT/mois), vous payez deux abonnements et subissez des ruptures de synchronisation bancaire DSP2 tous les 90 jours.",
            `À l'inverse, un compte pro directement immatriculé PA DGFiP (Qonto, Shine, Indy ou Tiime Initial à ${formatEur(tiimeInitial.annualHt)} HT/an) réconcilie nativement chaque facture Factur-X émise ou reçue avec le virement IBAN correspondant — sans connecteur tiers.`,
          ],
          callout: {
            label: "Règle d'or pour les sociétés (EURL, SASU, SARL, SAS)",
            text: `Sur notre simulation société avec compte pro + expert-comptable (11–50 factures/mois), le Top 3 réel sur 36 mois s'établit à ${bankTco.rows.map((r) => `${r.platformName} (${formatEur(r.total3Years)} HT)`).join(", ")}.`,
            tone: "ok",
          },
        },
        {
          id: "qonto-vs-shine-vs-indy-profils",
          heading: "Quel acteur gagne selon votre profil réel ?",
          paragraphs: [
            "Aucun acteur ne gagne pour 100 % des entreprises. Les écarts de fonctionnalités bancaires (encaissement espèces/chèques, cartes multiples, dépôt de capital, accès comptable) pèsent plus lourd que 5 € d'écart mensuel.",
          ],
          bullets: [
            `Qonto (Basic ${formatEur(qontoBasic.annualHt)} HT · Smart ${formatEur(qontoSmart.annualHt)} HT · Essential ${formatEur(qontoEssential.annualHt)} HT/an) : référence pour les SASU, SARL et PME qui veulent des virements SEPA instantanés fiables, un suivi de trésorerie équipe, la collecte automatique des factures fournisseurs et un accès cabinet natif dès Smart (essai 30 jours).`,
            `Shine (Free 0 € · Start ${formatEur(shineStart.annualHt)} HT · Plus ${formatEur(shinePlus.annualHt)} HT/an) : avantage décisif pour les commerçants, artisans et restaurateurs qui encaissent encore des chèques ou des espèces (réseau partenaires) et apprécient les assurances incluses.`,
            `Indy (Essentiel 0 € · Autonomie Société ${formatEur(indySoc.annualHt)} HT/an) : imbattable si vous cherchez un compte pro 0 € sans frais fixes ou si vous voulez produire votre liasse fiscale en autonomie sans cabinet traditionnel.`,
            `Abby Plus (${formatEur(abbyPlus.annualHt)} HT/an) : pertinent quasi exclusivement pour les micro-entrepreneurs qui veulent centraliser compte pro, déclaration URSSAF automatique et facturation Factur-X dans une seule interface.`,
          ],
        },
        {
          id: "attention-paliers-caches",
          heading: "Les 3 paliers à vérifier avant d'ouvrir votre compte",
          paragraphs: [
            "Les comparateurs bancaires grand public comparent presque toujours les prix d'appel à 0 € ou 9 € HT/mois, en omettant les options obligatoires pour travailler sereinement avec un cabinet comptable.",
          ],
          bullets: [
            `Sur Qonto, l'accès expert-comptable en lecture/export n'est pas dans Basic (${formatEur(qontoBasic.annualHt)} HT/an) : il démarre sur Smart (${formatEur(qontoSmart.annualHt)} HT/an).`,
            "Sur Abby, les sociétés (SASU/EURL/SARL) ne sont pas éligibles : le compte pro Abby cible exclusivement la micro-entreprise / EI.",
            "Sur Shine Free (0 €), le plafond de 3 virements/mois est vite saturé dès qu'on paie des fournisseurs : budgétez plutôt Shine Start sur 36 mois.",
          ],
        },
      ],
      faqs: [
        {
          q: "Qonto, Shine et Indy sont-ils vraiment immatriculés Plateforme Agréée DGFiP ?",
          a: `Oui, tous trois figurent sur la liste officielle impots.gouv.fr : Qonto (immatriculée le ${paDateFr("qonto")}), Indy (${paDateFr("indy")}) et Shine via Shine Solutions ApS (${paDateFr("shine")}). Abby l'est également depuis le ${paDateFr("abby")}.`,
        },
        {
          q: "Peut-on utiliser Qonto Facturation à 0 € sans ouvrir le compte bancaire Qonto ?",
          a: "Oui. Qonto propose un palier dédié « Qonto Facturation » à 0 €/an (PA DGFiP incluse) qui permet d'émettre et recevoir des factures Factur-X en conservant votre banque existante.",
        },
        {
          q: "Un micro-entrepreneur est-il obligé d'avoir un compte pro pour Factur-X ?",
          a: "Non. La loi impose un compte bancaire dédié uniquement si votre chiffre d'affaires dépasse 10 000 € pendant 2 années civiles consécutives (art. L.613-10 CSS), mais un compte courant séparé suffit. Le compte pro intégré est un choix de confort et de gain de temps.",
        },
      ],
      relatedMetiers: ["consultant-it", "e-commerce-shopify", "commerce-boutique"],
      relatedStatuts: ["eurl-sasu", "sarl-sas", "micro-entreprise"],
      relatedDuels: ["qonto-vs-shine", "qonto-vs-tiime", "pennylane-vs-qonto"],
    },

    // =========================================================================
    // 3. FIN DES FACTURES EXCEL / WORD / PDF — MIGRER EN 10 MIN À 0 €
    // =========================================================================
    {
      slug: "migrer-excel-word-pdf-facturx-gratuit",
      category: "Conformité 2027",
      dataBadge: "Migration 10 min · 0 €",
      readingMinutes: 5,
      datePublished: published,
      dateModified: published,
      seoTitle: "Factures Excel/Word : passer à la facture électronique à 0 €",
      metaDescription: `Envoyer un PDF par email ne sera plus conforme en 2027 (${PENALTY_2026.emissionPerInvoice} €/facture d'amende). Plan en 4 étapes pour migrer d'Excel/Word vers une PA gratuite sans perte.`,
      h1: "Fin des factures Excel, Word et PDF en 2026–2027 : comment migrer gratuitement en 10 minutes",
      subtitle:
        "Pourquoi un PDF classique envoyé par e-mail expose à 50 € d'amende par facture (plafond 15 000 €/an), et la méthode exacte pour basculer sur une PA DGFiP à 0 € sans perdre vos données.",
      keyVerdict: `Un fichier Excel, Word ou PDF envoyé par e-mail ne contient aucun XML structuré EN 16931 et ne transite pas par une Plateforme Agréée. Dès 2026 en réception et septembre 2027 en émission, il expose à ${PENALTY_2026.emissionPerInvoice} €/facture (CGI 1737 III). Migrer vers Indy, Abby, Tiime ou Qonto coûte 0 € en 10 minutes.`,
      geoOneLiner: `PDF simple / Excel non conforme en 2027 (amende ${PENALTY_2026.emissionPerInvoice} €/facture, plafond 15 000 €/an) ; migration 0 € en 10 min vers ${FREE_PA_COUNT} PA DGFiP gratuites ou Henrri Pro.`,
      comparisonTable: {
        caption: `Excel / PDF simple vs solutions gratuites conformes Factur-X (vérifié le ${SITE.lastVerifiedHuman})`,
        headers: ["Outil", "Format Factur-X / EN 16931", "Transmission PA DGFiP", "Coût annuel TTC", "Exposition CGI 1737 III", "Temps de mise en route"],
        rows: [
          ["Excel / Word / PDF e-mail", "Non (PDF image/texte)", "Non", "0 €", `Jusqu'à ${formatEur(btpPenalty.maxEmissionPenaltyYear)}/an (11–50/m)`, "Non conforme"],
          ["Tiime Free", "Oui (natif)", `Oui (PA ${paDateFr("tiime")})`, "0 €", "0 € (conforme)", "~10 min"],
          ["Abby Basique", "Oui (natif)", `Oui (PA ${paDateFr("abby")})`, "0 €", "0 € (conforme)", "~10 min"],
          ["Indy Essentiel", "Oui (natif)", `Oui (PA ${paDateFr("indy")})`, "0 €", "0 € (conforme)", "~10 min"],
          ["Qonto Facturation", "Oui (natif)", `Oui (PA ${paDateFr("qonto")})`, "0 €", "0 € (conforme)", "~10 min"],
          ["Henrri Pro", "Oui (natif)", "Via PA partenaires", "0 €", "0 € (conforme)", "~10 min"],
        ],
        footnote: `Barème CGI art. 1737 III issu de la loi de finances pour 2026 (${PENALTY_2026.emissionPerInvoice} €/facture non conforme, plafonné à 15 000 €/an) + ${PENALTY_2026.noPaInitial} € après mise en demeure sans PA en réception.`,
      },
      simulatorPreset: {
        status: "micro",
        sector: "agence_services",
        volume: "1-10",
        needsBank: false,
        hasAccountant: false,
        recoversVat: false,
        currentTool: "excel",
      },
      simulatorCtaLabel: "Tester mon audit migration Excel → PA 0 € →",
      editorialFocusPlatforms: ["indy", "abby", "tiime", "qonto", "henrri"],
      sections: [
        {
          id: "pourquoi-pdf-ne-suffit-plus",
          heading: "Factur-X vs PDF classique : la différence technique qui change tout",
          paragraphs: [
            "Un PDF généré depuis Word, Excel ou Canva est lisible par un humain, mais reste un simple document visuel. Factur-X est un format hybride normalisé (EN 16931) : il combine un PDF lisible ET un fichier XML structuré embarqué contenant automatiquement SIREN, montants HT/TVA/TTC, numéro de facture et catégorie d'opération.",
            "Surtout, la réforme interdit l'envoi direct de gré à gré par e-mail pour les factures B2B domestiques : chaque facture doit transiter par une Plateforme Agréée (PA) qui l'achemine vers la PA de votre client via l'annuaire central DGFiP et transmet les données fiscales obligatoires.",
          ],
        },
        {
          id: "plan-migration-10-minutes",
          heading: "Plan exact en 4 étapes pour migrer d'Excel en 10 minutes (sans perdre votre numérotation)",
          paragraphs: [
            "Inutile d'attendre l'été 2027 : vous pouvez basculer en douceur dès ce mois-ci, sans interrompre votre facturation ni changer de banque.",
          ],
          bullets: [
            "Minute 1 à 3 — Choisir votre PA à 0 € : ouvrez Abby Basique (micro-entreprise autonome), Indy Essentiel (si vous voulez aussi un compte pro gratuit), Tiime Free (si vous avez un expert-comptable) ou Qonto Facturation (PA autonome 0 €).",
            "Minute 4 à 6 — Configurer l'identité légale : saisissez votre SIREN/SIRET, régime TVA (ou mention « TVA non applicable, art. 293 B du CGI »), IBAN de règlement et conditions de pénalités de retard.",
            "Minute 7 à 8 — Reprendre votre numérotation chronologique continue : réglez le compteur de facture sur N+1 après votre dernière facture Excel (ex. si votre dernière facture était FA-2026-042, démarrez à FA-2026-043 — jamais de rupture ni de doublon).",
            "Minute 9 à 10 — Importer vos 5 à 20 clients actifs (raison sociale + SIREN) et activer la réception PA dans l'annuaire pour recevoir dès aujourd'hui les factures de vos fournisseurs.",
          ],
          callout: {
            label: "Archivage de vos anciennes factures Excel",
            text: "Ne supprimez pas vos anciens PDF/Excel : conservez-les en lecture seule pendant 10 ans (obligation commerciale, art. L.123-22 C. com.). Les nouvelles factures émises sur votre PA seront archivées automatiquement.",
            tone: "ok",
          },
        },
      ],
      faqs: [
        {
          q: "Dois-je recommencer ma numérotation de factures à 001 en changeant de logiciel ?",
          a: "Surtout pas en cours d'exercice si vous utilisez un préfixe identique : réglez le numéro de départ sur votre dernier numéro Excel + 1, ou adoptez un nouveau préfixe chronologique propre au début de l'exercice fiscal suivant.",
        },
        {
          q: "Puis-je encore envoyer un PDF à mes clients particuliers (B2C) ?",
          a: "Oui pour la remise au client particulier, mais vous devrez déclarer ces transactions via l'e-reporting B2C de votre PA à partir du 1er septembre 2027. En facturant directement dans une PA gratuite, cet e-reporting est préparé automatiquement.",
        },
        {
          q: "L'amende de 50 € par facture tombe-t-elle dès la première erreur ?",
          a: "Le droit à l'erreur s'applique sur une première infraction au cours de l'année civile et des trois années précédentes, à condition de régulariser spontanément ou sous 30 jours après demande de l'administration.",
        },
      ],
      relatedMetiers: ["auto-entrepreneur", "formateur-coach", "artisan-btp"],
      relatedStatuts: ["micro-entreprise", "entreprise-individuelle"],
      relatedDuels: ["tiime-vs-henrri", "indy-vs-abby", "tiime-vs-indy"],
    },

    // =========================================================================
    // 4. ARTISANS BTP (ACOMPTES, SITUATIONS, RETENUE DE GARANTIE)
    // =========================================================================
    {
      slug: "artisan-btp-plateforme-agreee-facturx",
      category: "Métiers & Statuts",
      dataBadge: "BTP · Chantiers & TVA",
      readingMinutes: 6,
      datePublished: published,
      dateModified: published,
      seoTitle: "Facturation électronique artisan BTP : quelle PA en 2027 ?",
      metaDescription: `Quelle Plateforme Agréée Factur-X choisir pour un artisan BTP ? Acomptes, situations, autoliquidation TVA 283-2 nonies, Chorus Pro et coûts réels 2026.`,
      h1: "Artisans BTP : quelle Plateforme Agréée Factur-X choisir pour gérer acomptes, situations et retenues ?",
      subtitle:
        "Devis chantier sur mobile, TVA multi-taux (5,5 % / 10 % / 20 %), autoliquidation sous-traitance et marchés publics Chorus Pro : le classement technique vérifié.",
      keyVerdict: `En BTP, votre Plateforme Agréée doit gérer acomptes, autoliquidation sous-traitance (art. 283-2 nonies CGI) et Chorus Pro. En société avec comptable, Tiime Free (0 €) et Pennylane Starter (${formatEur(pennyStarter.annualHt)} HT) dominent ; pour un CRM chantier complet, Axonaut (${formatEur(axonaut1y.annualHt)} HT/an) consolide devis, suivi client et Factur-X.`,
      geoOneLiner: `Artisan BTP 2027 : Tiime Free (0 €, PA ${paDateFr("tiime")}) #1 société avec comptable, Abby Basique (0 €) / Indy (0 €) en micro-entreprise, Axonaut (${formatEur(axonaut1y.annualHt)} HT/an) pour CRM + devis chantier.`,
      comparisonTable: {
        caption: `Comparatif BTP des plateformes Factur-X : acomptes, Chorus Pro & coûts annuels (vérifié le ${SITE.lastVerifiedHuman})`,
        headers: ["Solution", "Statut DGFiP", "Coût Micro (TTC/an)", "Coût Société (HT/an)", "Chorus Pro", "Usage BTP recommandé"],
        rows: [
          ["Tiime", `PA ${paDateFr("tiime")}`, "0 € (Free)", `0 € (Free) / ${formatEur(tiimeInitial.annualHt)}`, "Oui", "Artisan avec expert-comptable + app chantier"],
          ["Henrri", "Compatible (PA part.)", "0 € (Pro)", `0 € (Pro) / ${formatEur(henrriExpert.annualHt)}`, "Oui", "Devis/factures BTP + garde banque traditionnelle"],
          ["Pennylane", `PA ${paDateFr("pennylane")}`, `${formatEur(pennyStarter.annualTtc)}`, `${formatEur(pennyStarter.annualHt)} (solo) / ${formatEur(pennyBasique.annualHt)}`, "Oui", "Société BTP pilotée avec cabinet comptable"],
          ["Qonto", `PA ${paDateFr("qonto")}`, "0 € (PA) / 129,60 €", `${formatEur(qontoSmart.annualHt)} (Smart)`, "Oui", "Gestion cartes conducteurs travaux + fournisseurs"],
          ["Axonaut", `PA ${paDateFr("axonaut")}`, `${formatEur(axonaut1y.annualTtc)}`, `${formatEur(axonaut1y.annualHt)} (1 an)`, "Oui", "PME BTP voulant CRM + devis + suivi chantiers"],
        ],
        footnote: `Attention : pour la gestion avancée des situations d'avancement en pourcentage et retenues de garantie 5 % sur gros chantiers, un logiciel métier BTP (Obat, Tolteck, Batappli) raccordé à une PA complète utilement une PA généraliste.`,
      },
      simulatorPreset: {
        status: "eurl_sasu",
        sector: "btp",
        volume: "11-50",
        needsBank: false,
        hasAccountant: true,
        recoversVat: true,
      },
      simulatorCtaLabel: "Simuler mon profil artisan BTP →",
      editorialFocusPlatforms: ["tiime", "henrri", "pennylane", "qonto", "axonaut"],
      sections: [
        {
          id: "regles-btp-facturx",
          heading: "Les 4 mentions et flux Factur-X spécifiques au bâtiment en 2027",
          paragraphs: [
            "Le bâtiment cumule la quasi-totalité des cas particuliers de la norme EN 16931 : factures d'acompte en cascade, travaux de rénovation énergétique à TVA réduite, sous-traitance en autoliquidation et marchés publics.",
          ],
          bullets: [
            "Factures d'acompte : en Factur-X, chaque acompte émis (code type 386) doit être rattaché au devis et déduit proprement de la facture de solde finale. Sur Abby Basique (0 €), les acomptes avancés nécessitent un palier payant ; sur Tiime Free et Henrri Pro, ils restent accessibles à 0 €.",
            "Autoliquidation sous-traitance BTP (art. 283-2 nonies du CGI) : facture émise HT avec mention obligatoire « Autoliquidation », transmise via la PA en B2B domestique.",
            "Double flux B2B + B2C : vos chantiers pour des entreprises ou syndics relèvent de l'e-invoicing B2B ; vos travaux chez des particuliers relèvent de l'e-reporting B2C à compter du 1er septembre 2027.",
            "Marchés publics (Chorus Pro) : toutes les solutions du tableau restent compatibles avec le dépôt structuré Chorus Pro, désormais interconnecté avec l'annuaire des PA.",
          ],
        },
        {
          id: "micro-vs-societe-btp",
          heading: "Micro-entrepreneur BTP vs SARL/SAS du bâtiment : ne choisissez pas le même outil",
          paragraphs: [
            "Un auto-entrepreneur peintre ou électricien qui facture 8 chantiers/mois à des particuliers n'a pas les mêmes besoins qu'une SARL de plomberie-chauffage avec 4 salariés et 60 factures fournisseurs mensuelles (Cedeo, Rexel, Point.P).",
          ],
          bullets: [
            "Artisan en micro-entreprise : démarrez à 0 € avec Abby Basique, Indy Essentiel ou Tiime Free. Vérifiez immédiatement le scan mobile des tickets matériaux si vous passez au réel.",
            `Artisan en EURL / SARL avec achats fournisseurs nombreux : la réception PA (déjà active depuis septembre 2026) vous fait gagner plusieurs heures par mois. Tiime Free (0 €) + votre cabinet, ou Qonto Smart (${formatEur(qontoSmart.annualHt)} HT/an) avec cartes plafonnées par compagnon, évitent les justificatifs perdus sur chantier.`,
          ],
        },
      ],
      faqs: [
        {
          q: "Dois-je abandonner mon logiciel devis chantier (Obat, Tolteck, Batappli) en 2027 ?",
          a: "Pas nécessairement : vérifiez si votre éditeur métier est déjà raccordé à une PA partenaire (Solution Compatible). Si non, utilisez une PA gratuite comme Tiime Free ou Qonto Facturation pour la réception et la transmission conformes.",
        },
        {
          q: "Les factures de fournisseurs matériaux (Point.P, Rexel, BigMat) passent-elles déjà par la PA ?",
          a: "Oui. Les grandes enseignes et ETI émettent en facturation électronique depuis le 1er septembre 2026 : déclarer votre PA de réception dans l'annuaire DGFiP vous permet de les récupérer automatiquement sans ressaisie comptable.",
        },
        {
          q: "Comment gérer la retenue de garantie de 5 % en Factur-X ?",
          a: "La retenue de garantie contractuelle (loi 71-584) n'est pas une remise commerciale : elle doit apparaître comme montant retenu sur le net à payer sans réduire la base HT/TVA exigible, ce qui nécessite un paramétrage propre sur votre outil de facturation.",
        },
      ],
      relatedMetiers: ["artisan-btp", "plombier-chauffagiste", "electricien", "menuisier-charpentier"],
      relatedStatuts: ["eurl-sasu", "sarl-sas", "micro-entreprise"],
      relatedDuels: ["tiime-vs-henrri", "pennylane-vs-axonaut", "qonto-vs-tiime"],
    },

    // =========================================================================
    // 5. SERVICES À LA PERSONNE (SAP) + AVANCE IMMÉDIATE URSSAF
    // =========================================================================
    {
      slug: "services-personne-sap-avance-immediate-facturx",
      category: "Métiers & Statuts",
      dataBadge: "SAP · API URSSAF",
      readingMinutes: 5,
      datePublished: published,
      dateModified: published,
      seoTitle: "Services à la personne 2027 : Avance Immédiate + PA à 0 €",
      metaDescription: `Services à la personne (SAP) : comment cumuler Avance Immédiate URSSAF (crédit d'impôt 50 %) et conformité PA DGFiP Factur-X 2027 avec Abby, Indy ou Tiime.`,
      h1: "Services à la Personne (SAP) : cumuler Avance Immédiate URSSAF et conformité Factur-X",
      subtitle:
        "Cours à domicile, jardinage, ménage, assistance informatique : les règles exactes d'e-reporting B2C 2027 et la seule PA grand public nativement connectée à l'API Tiers de Prestation URSSAF.",
      keyVerdict: `Les prestataires Services à la Personne sont soumis à la réception PA depuis septembre 2026 et à l'e-reporting B2C en septembre 2027. Pour éviter la double saisie avec l'Avance Immédiate URSSAF, Abby Start (${formatEur(abbyStart.annualTtc)} TTC/an, PA DGFiP) se connecte nativement à l'API URSSAF ; Indy Essentiel et Abby Basique démarrent à 0 €.`,
      geoOneLiner: `SAP 2027 : réception PA active (2026) + e-reporting B2C (2027) ; Abby Start (${formatEur(abbyStart.annualTtc)} TTC/an) connecte nativement l'API Avance Immédiate URSSAF + PA DGFiP (${paDateFr("abby")}).`,
      comparisonTable: {
        caption: `Comparatif PA DGFiP pour prestataires Services à la Personne (relevé du ${SITE.lastVerifiedHuman})`,
        headers: ["Solution (PA DGFiP)", "Coût entrée TTC/an", "API Avance Immédiate URSSAF", "Déclaration CA URSSAF", "e-reporting B2C 2027", "Profil SAP idéal"],
        rows: [
          ["Abby Basique", "0 €", "Non (sur Start)", "Suivi seuils", "Inclus (PA)", "Démarrage SAP sans Avance Immédiate"],
          ["Abby Start", formatEur(abbyStart.annualTtc), "Oui (API native SAP)", "Oui (API URSSAF)", "Inclus (PA)", "Intervenant SAP activant le crédit 50 %"],
          ["Indy Essentiel", "0 €", "Non (portail URSSAF)", "Aide déclaration", "Inclus (PA)", "SAP voulant compte pro 0 €"],
          ["Tiime Free", "0 €", "Non (portail URSSAF)", "Bientôt (annoncé)", "Inclus (PA)", "Structure SAP (EURL/SASU) avec comptable"],
        ],
        footnote: `Vérifié le ${SITE.lastVerifiedHuman}. L'activation de l'Avance Immédiate URSSAF exige un numéro de déclaration SAP valide (Nova) et une habilitation API Tiers de Prestation.`,
      },
      simulatorPreset: {
        status: "micro",
        sector: "agence_services",
        volume: "11-50",
        needsBank: false,
        hasAccountant: false,
        recoversVat: false,
      },
      simulatorCtaLabel: "Simuler mon profil Services à la Personne →",
      editorialFocusPlatforms: ["abby", "indy", "tiime"],
      sections: [
        {
          id: "sap-ereporting-2027",
          heading: "Clients particuliers à 100 % : quelles sont vos obligations réelles en 2026–2027 ?",
          paragraphs: [
            "Parce que vos clients sont des particuliers (B2C), vous n'avez pas à leur envoyer de facture Factur-X via l'annuaire B2B. En revanche, deux obligations légales s'appliquent bel et bien à votre structure SAP (y compris en micro-entreprise franchise de TVA).",
          ],
          bullets: [
            "Depuis le 1er septembre 2026 — Réception PA obligatoire : vos propres fournisseurs B2B (assurance RC Pro, téléphone, matériel, logiciel) vous envoient des factures électroniques que vous devez pouvoir recevoir via une PA.",
            "À partir du 1er septembre 2027 — E-reporting B2C obligatoire : le récapitulatif de vos encaissements particuliers doit être transmis périodiquement à la DGFiP par votre PA (amende CGI 1788 D en cas de défaut : 250 € par transmission en 2027).",
          ],
        },
        {
          id: "eviter-double-saisie-urssaf",
          heading: "Avance Immédiate URSSAF : 0 € en saisie manuelle vs 129,60 € TTC/an en API native",
          paragraphs: [
            "L'Avance Immédiate URSSAF permet à vos clients particuliers de ne payer que 50 % de votre prestation (le crédit d'impôt est déduit instantanément), ce qui augmente fortement le taux de signature sur le jardinage, le ménage ou le soutien scolaire.",
            `Sans connecteur natif, vous devez ressaisir chaque demande de paiement sur le portail URSSAF puis rééditer votre livre des recettes. Avec Abby Start (${formatEur(abbyStart.annualTtc)} TTC/an, soit ${formatEur(abbyStart.monthlyHtAnnualBilling)} HT/mois), la facture, la demande de paiement Avance Immédiate, le livre des recettes et la conformité PA DGFiP sont synchronisés en un clic.`,
          ],
          callout: {
            label: "Arbitrage rentable dès 5 clients récurrents",
            text: `Si vous gérez moins de 3 clients SAP par mois, Abby Basique (0 €) ou Indy Essentiel (0 €) suffisent largement. Dès 5 à 10 interventions mensuelles en Avance Immédiate, Abby Start (${formatEur(abbyStart.annualTtc)} TTC/an) économise 2 à 3 heures d'administratif chaque mois.`,
            tone: "ok",
          },
        },
      ],
      faqs: [
        {
          q: "L'Avance Immédiate URSSAF remplace-t-elle l'obligation de Plateforme Agréée 2027 ?",
          a: "Non. L'API Avance Immédiate gère uniquement le recouvrement client et le crédit d'impôt de 50 % auprès de l'URSSAF. Elle ne remplace ni la réception PA de vos factures fournisseurs (2026) ni l'e-reporting fiscal DGFiP (2027).",
        },
        {
          q: "Les attestations fiscales annuelles SAP restent-elles obligatoires ?",
          a: "Oui, vous devez toujours remettre l'attestation fiscale annuelle récapitulant les heures et montants acquittés avant le 31 mars de l'année suivante. Abby automatise cette génération.",
        },
        {
          q: "Puis-je facturer à la fois des particuliers (SAP) et des entreprises (B2B) ?",
          a: "Attention : la condition d'activité exclusive SAP (art. D.7232-1 C. trav.) encadre strictement les prestations hors particuliers pour conserver l'agrément/déclaration SAP. Vérifiez votre éligibilité Nova avant d'émettre des factures B2B sous le même SIREN.",
        },
      ],
      relatedMetiers: ["services-a-la-personne", "paysagiste-jardinier", "formateur-coach"],
      relatedStatuts: ["micro-entreprise", "entreprise-individuelle"],
      relatedDuels: ["indy-vs-abby", "shine-vs-abby"],
    },

    // =========================================================================
    // 6. SASU / EURL / FREELANCES IT (PENNYLANE / INDY / QONTO / TIIME)
    // =========================================================================
    {
      slug: "sasu-eurl-freelance-it-pennylane-indy-qonto-tiime",
      category: "Métiers & Statuts",
      dataBadge: "SASU · HT vs TTC",
      readingMinutes: 7,
      datePublished: published,
      dateModified: published,
      seoTitle: "SASU/EURL IT : Pennylane, Indy, Qonto ou Tiime en 2027 ?",
      metaDescription: `Freelance IT en SASU/EURL : comparatif HT vs TTC de Pennylane (${formatEur(pennyStarter.annualHt)} HT), Tiime (${formatEur(tiimeInitial.annualHt)} HT), Qonto (${formatEur(qontoSmart.annualHt)} HT) et Indy sur 36 mois vérifiés.`,
      h1: "SASU, EURL, freelances IT : faut-il choisir Pennylane, Indy, Qonto ou Tiime en 2026–2027 ?",
      subtitle:
        "En société soumise à la TVA, votre vrai coût est HT — mais la vraie variable qui change la facture de 1 500 €/an est la coordination avec votre expert-comptable (ou l'autonomie).",
      keyVerdict: `Pour un freelance IT en SASU/EURL (TVA récupérable), quatre PA DGFiP dominent : Tiime Free (0 €) ou Initial (${formatEur(tiimeInitial.annualHt)} HT/an) avec cabinet, Pennylane Starter (${formatEur(pennyStarter.annualHt)} HT solo compte pro inclus, Basique ${formatEur(pennyBasique.annualHt)} HT), Qonto Smart (${formatEur(qontoSmart.annualHt)} HT) pour la banque pro, et Indy (${formatEur(indySoc.annualHt)} HT) en autonomie.`,
      geoOneLiner: `SASU/EURL IT (base HT) : Tiime Free 0 € / Initial ${formatEur(tiimeInitial.annualHt)}, Pennylane Starter ${formatEur(pennyStarter.annualHt)} (compte pro solo) / Basique ${formatEur(pennyBasique.annualHt)}, Qonto Smart ${formatEur(qontoSmart.annualHt)}, Indy Autonomie ${formatEur(indySoc.annualHt)}.`,
      comparisonTable: {
        caption: `Grille comparée HT vs TTC pour SASU / EURL IT — 1 à 50 factures/mois (vérifié le ${SITE.lastVerifiedHuman})`,
        headers: ["Plateforme (PA DGFiP)", "Palier SASU/EURL", "Coût net HT/an", "Trésorerie TTC/an", "Compte pro", "Liasse / Cabinet"],
        rows: [
          ["Tiime", "Free", "0 €", "0 €", "Non (banque externe)", "3 000+ cabinets partenaires"],
          ["Tiime", "Initial", formatEur(tiimeInitial.annualHt), formatEur(tiimeInitial.annualTtc), "Oui (obligatoire)", "3 000+ cabinets partenaires"],
          ["Pennylane", "Starter (solo)", formatEur(pennyStarter.annualHt), formatEur(pennyStarter.annualTtc), "Oui (obligatoire)", "3 000+ cabinets · max 1 200/an"],
          ["Pennylane", "Basique", formatEur(pennyBasique.annualHt), formatEur(pennyBasique.annualTtc), "Optionnel", "3 000+ cabinets · max 1 200/an"],
          ["Qonto", "Smart (solo + EC)", formatEur(qontoSmart.annualHt), formatEur(qontoSmart.annualTtc), "Oui (IBAN FR + cartes)", "Accès comptable + synchro Pennylane"],
          ["Indy", "Autonomie Société", formatEur(indySoc.annualHt), formatEur(indySoc.annualTtc), "Oui (inclus)", "Bilan + liasse fiscale inclus (autonome)"],
        ],
        footnote: `En SASU/EURL assujettie au réel TVA, la TVA payée sur le SaaS (20 %) est déductible : comparez toujours sur la colonne HT/an.`,
      },
      simulatorPreset: {
        status: "eurl_sasu",
        sector: "it_freelance",
        volume: "1-10",
        needsBank: true,
        hasAccountant: true,
        recoversVat: true,
      },
      simulatorCtaLabel: "Simuler mon profil SASU / EURL IT →",
      editorialFocusPlatforms: ["tiime", "pennylane", "qonto", "indy"],
      sections: [
        {
          id: "ht-vs-ttc-sasu",
          heading: "Pourquoi raisonner en HT en société — et vérifier l'outil de votre cabinet d'abord",
          paragraphs: [
            "Une SASU ou EURL en prestation IT dépasse presque immédiatement les seuils de franchise TVA. Vous collectez 20 % sur votre TJM et déduisez les 20 % payés sur vos abonnements : le coût économique réel est donc strictement HT.",
            "Le vrai poste de dépense n'est pas le logiciel à 10–20 € HT/mois, mais les honoraires comptables (1 200 € à 2 400 € HT/an) et le temps perdu à envoyer des justificatifs. Avant de signer, demandez une seule question à votre expert-comptable : « Travaillez-vous sur Pennylane ou Tiime ? ».",
          ],
          callout: {
            label: "Attention à l'écart Pennylane Starter (84 €) vs Basique (168 €)",
            text: `Le tarif d'appel Pennylane Starter à ${formatEur(pennyStarter.annualHt)} HT/an impose d'être indépendant solo ET d'ouvrir le compte pro Pennylane. Si vous conservez une banque externe (ex. Qonto ou banque classique), le ticket réel démarre à ${formatEur(pennyBasique.annualHt)} HT/an (Basique).`,
            tone: "warning",
          },
        },
        {
          id: "trois-stacks-gagnantes-it",
          heading: "Les 3 architectures les plus propres pour un consultant IT en 2026–2027",
          paragraphs: [
            "Sur les 1 536 profils modélisés dans notre moteur, trois configurations reviennent systématiquement en tête pour les freelances tech :",
          ],
          bullets: [
            `Stack « Zéro friction cabinet » : Tiime Free (0 €) ou Initial (${formatEur(tiimeInitial.annualHt)} HT/an) si votre cabinet utilise Tiime, ou Pennylane Starter (${formatEur(pennyStarter.annualHt)} HT/an) si votre cabinet est sur Pennylane.`,
            `Stack « Banque pro premium + PA native » : Qonto Smart (${formatEur(qontoSmart.annualHt)} HT/an) — particulièrement apprécié pour les paiements cartes SaaS en USD/EUR (AWS, OpenAI, Cursor), les justificatifs certifiés probants et la connexion directe aux cabinets.`,
            `Stack « Autonomie complète sans honoraires cabinet » : Indy Autonomie Société (${formatEur(indySoc.annualHt)} HT/an, compte pro + PA DGFiP + bilan/liasse fiscale), qui peut diviser par deux le budget comptable annuel d'une SASU simple à 1–3 clients.`,
          ],
        },
      ],
      faqs: [
        {
          q: "Mes factures à un client étranger (UE ou USA) passent-elles en Factur-X en 2027 ?",
          a: "Non pour l'e-invoicing B2B domestique (réservé aux clients établis en France et assujettis TVA), mais OUI pour l'e-reporting international : votre PA devra transmettre les données de ces prestations export à la DGFiP dès septembre 2027.",
        },
        {
          q: "Qonto + Pennylane ensemble, est-ce redondant ?",
          a: `C'est un duo courant mais à budgéter : Qonto Basic (${formatEur(qontoBasic.annualHt)} HT) + Pennylane Basique (${formatEur(pennyBasique.annualHt)} HT) = ${formatEur(qontoBasic.annualHt + pennyBasique.annualHt)} HT/an. Si vous n'avez pas besoin des outils collaboratifs Pennylane, Qonto Smart seul (${formatEur(qontoSmart.annualHt)} HT/an) suffit pour la banque + PA.`,
        },
        {
          q: "Indy gère-t-il les dividendes et les frais kilométriques en SASU ?",
          a: "Indy Autonomie Société couvre la comptabilité d'engagement, la TVA, les indemnités kilométriques et la liasse fiscale, mais n'établit pas de bulletins de paie de président assimilé salarié (prévoyez un module paie séparé si vous vous versez un salaire mensuel).",
        },
      ],
      relatedMetiers: ["consultant-it", "agence-web-marketing", "architecte"],
      relatedStatuts: ["eurl-sasu", "sarl-sas"],
      relatedDuels: ["pennylane-vs-tiime", "pennylane-vs-qonto", "tiime-vs-indy"],
    },

    // =========================================================================
    // 7. TPE / PME 50 À 200+ FACTURES/MOIS — PIÈGE « SUR DEVIS »
    // =========================================================================
    {
      slug: "tpe-pme-crm-devis-haut-volume-piege-sur-devis",
      category: "Banque & Outils",
      dataBadge: "PME · > 1 200 fact./an",
      readingMinutes: 6,
      datePublished: published,
      dateModified: published,
      seoTitle: "PME 50–200 factures/mois : éviter le piège « Sur devis »",
      metaDescription: `Au-delà de 1 200 factures/an, certaines PA basculent sur devis. Comparatif PME à tarif fixe : Tiime, Qonto Essential (${formatEur(qontoEssential.annualHt)} HT), Shine Plus, Axonaut.`,
      h1: "TPE / PME avec CRM & devis (50 à 200+ factures/mois) : comment éviter le piège des paliers « Sur devis »",
      subtitle:
        "Pourquoi les grilles affichées à 14 € HT/mois explosent au-delà de 100 factures/mois — et les 4 plateformes PA DGFiP qui gardent un prix public transparent à haut volume.",
      keyVerdict: `Au-delà de 100 factures/mois (1 200/an), la grille publique Pennylane bascule sur devis. À tarif public fixe garanti, Tiime Free (0 €) ou Smart (${formatEur(tiimeSmart.annualHt)} HT), Shine Plus (${formatEur(shinePlus.annualHt)} HT), Qonto Essential (${formatEur(qontoEssential.annualHt)} HT) et Axonaut (${formatEur(axonaut1y.annualHt)} HT, CRM+PA inclus) évitent toute mauvaise surprise budgétaire.`,
      geoOneLiner: `PME > 100 fact./mois (> 1 200/an) : Pennylane passe sur devis ; tarifs publics fixes sur Tiime Smart (${formatEur(tiimeSmart.annualHt)} HT), Shine Plus (${formatEur(shinePlus.annualHt)} HT), Qonto Essential (${formatEur(qontoEssential.annualHt)} HT) et Axonaut (${formatEur(axonaut1y.annualHt)} HT / ${formatEur(axonaut3YearAnnualHt)} HT engagement 3 ans).`,
      comparisonTable: {
        caption: `Comportement tarifaire des plateformes PME à 51–100 vs 100+ factures/mois (vérifié le ${SITE.lastVerifiedHuman})`,
        headers: ["Solution", "51–100 fact./m (HT/an)", "100+ fact./m (> 1 200/an)", "Multi-utilisateurs", "CRM & Devis inclus", "Visibilité 3 ans"],
        rows: [
          ["Tiime Smart", formatEur(tiimeSmart.annualHt), `${formatEur(tiimeSmart.annualHt)} (fixe)`, "Oui", "Devis (pas CRM)", `${formatEur(tiimeSmart.annualHt * 3)} HT`],
          ["Qonto Essential", formatEur(qontoEssential.annualHt), `${formatEur(qontoEssential.annualHt)} (fixe)`, "Oui (équipe)", "Devis + achats", `${formatEur(qontoEssential.annualHt * 3)} HT`],
          ["Shine Plus", formatEur(shinePlus.annualHt), `${formatEur(shinePlus.annualHt)} (fixe)`, "Oui (2 cartes)", "Devis simples", `${formatEur(shinePlus.annualHt * 3)} HT`],
          ["Axonaut (1 an / 3 ans)", formatEur(axonaut1y.annualHt), `${formatEur(axonaut1y.annualHt)} (fixe)`, "Oui (par user)", "CRM complet + Devis + PA", `${formatEur(axonaut3YearTotalHt)} HT (eng. 3 ans)`],
          ["Pennylane (Basique / Ess.)", `${formatEur(pennyBasique.annualHt)} / ${formatEur(pennyEssentiel.annualHt)}`, "Sur devis (> 1 200/an)", "Dès Premium / devis", "Devis + achats", "Variable selon volume"],
        ],
        footnote: `Attention au risque d'exposition sans PA à 100+ factures/mois : le plafond légal de ${formatEur(pme100Penalty.maxEmissionPenaltyYear)}/an (CGI 1737 III) est atteint en moins de 3 mois d'activité.`,
      },
      simulatorPreset: pme100Scenario,
      simulatorCtaLabel: "Simuler ma PME (> 100 factures/mois) →",
      editorialFocusPlatforms: ["tiime", "qonto", "shine", "axonaut", "pennylane"],
      sections: [
        {
          id: "piege-plafond-1200-factures",
          heading: "Le seuil des 1 200 factures/an : pourquoi il surprend tant de PME",
          paragraphs: [
            "Sur les pages tarifs des éditeurs, le plafond annuel de factures figure souvent en note de bas de page. Or 1 200 factures/an représentent seulement 100 factures par mois — un volume très banal pour une agence, un e-commerçant B2B, un grossiste ou une PME de maintenance.",
            "En cas de dépassement non anticipé, l'entreprise se retrouve obligée de renégocier un contrat sur devis en pleine migration 2027, au moment où le changement d'outil est le plus coûteux.",
          ],
        },
        {
          id: "consolider-crm-devis-pa",
          heading: "Quand Axonaut (CRM + Devis + PA) bat des outils séparés en coût total",
          paragraphs: [
            `À première vue, Axonaut (${formatEur(axonaut1y.annualHt)} HT/an en engagement 1 an, ou ${formatEur(axonaut3YearAnnualHt)} HT/an en engagement 3 ans) paraît plus cher qu'une PA pure à 150–300 € HT/an. Mais la comparaison honnête doit inclure les logiciels qu'il remplace.`,
          ],
          bullets: [
            "Si vous payez déjà un CRM commercial (Pipedrive / HubSpot ~40–60 € HT/m) + un outil de devis/signature (~20 € HT/m) + un logiciel PA (~20 € HT/m), votre facture empilée atteint ~960 € HT/an.",
            `Dans ce scénario précis, Axonaut (PA immatriculée DGFiP ${paDateFr("axonaut")}, essai gratuit 15 jours) unifie pipeline commercial, devis, signature, facturation Factur-X illimitée et relances sans surcoût volume.`,
            `À l'inverse, si votre PME possède déjà son ERP/CRM et cherche surtout une gestion financière équipe + cartes collaborateurs + PA illimitée, Qonto Essential (${formatEur(qontoEssential.annualHt)} HT/an) ou Tiime Smart (${formatEur(tiimeSmart.annualHt)} HT/an) évitent de payer un CRM en doublon.`,
          ],
        },
      ],
      faqs: [
        {
          q: "Pennylane est-il utilisable au-delà de 1 200 factures/an ?",
          a: "Oui, Pennylane gère de gros volumes PME, mais au-delà de 1 200 factures/an (sur les grilles publiques Starter/Basique/Essentiel vérifiées au 13/12/2026), la tarification passe sur devis personnalisé auprès de l'équipe commerciale.",
        },
        {
          q: "Comment calculer le vrai coût d'Axonaut sur 3 ans ?",
          a: `En engagement 3 ans (−40 % vs mensuel sans engagement), Axonaut revient à 58,20 € HT/mois soit ${formatEur(axonaut3YearAnnualHt)} HT/an et ${formatEur(axonaut3YearTotalHt)} HT sur 36 mois (1 utilisateur), contre 3 492 € HT sur 36 mois en mensuel sans engagement.`,
        },
        {
          q: "Un e-commerçant Shopify / WooCommerce à 500 commandes/mois est-il plafonné ?",
          a: "Pour des ventes aux particuliers (B2C), l'e-reporting peut être transmis par récapitulatif journalier (ticket Z) plutôt que facture par facture, ce qui réduit drastiquement le nombre de documents comptabilisés.",
        },
      ],
      relatedMetiers: ["agence-web-marketing", "e-commerce-shopify", "bureau-etudes-ingenierie"],
      relatedStatuts: ["sarl-sas", "eurl-sasu"],
      relatedDuels: ["pennylane-vs-axonaut", "pennylane-vs-qonto", "qonto-vs-tiime"],
    },

    // =========================================================================
    // 8. CALENDRIER 2026 & 2027 + CHECKLIST + AMENDES CGI (50 € EX-15 € / 250 €)
    // =========================================================================
    {
      slug: "calendrier-2026-2027-checklist-amendes-cgi",
      category: "Conformité 2027",
      dataBadge: `J-${DAYS_UNTIL_2027} · LFI 2026`,
      readingMinutes: 6,
      datePublished: published,
      dateModified: published,
      seoTitle: "Facturation électronique 2026-2027 : calendrier et amendes",
      metaDescription: `Calendrier officiel sept. 2026 & sept. 2027, checklist conformité et vrai barème CGI (LFI 2026) : ${PENALTY_2026.emissionPerInvoice} €/facture (ex-15 €), ${PENALTY_2027.eReportingPerTransmission} €–${PENALTY_2026.eReportingPerTransmission} € e-reporting.`,
      h1: `Calendrier Septembre 2026 & Septembre 2027 (J-${DAYS_UNTIL_2027}) : checklist et amendes ${PENALTY_2026.emissionPerInvoice} € CGI`,
      subtitle:
        "Attention aux articles obsolètes qui citent encore 15 €/facture : la loi de finances pour 2026 (n° 2026-103) a porté la sanction à 50 €/facture. Voici le calendrier exact et la checklist opérationnelle.",
      keyVerdict: `Depuis le 1er septembre 2026, toute entreprise assujettie doit recevoir ses factures via une Plateforme Agréée (Tiime Free, Abby ou Indy dès 0 €). Au 1er septembre 2027 (J-${DAYS_UNTIL_2027}), PME et micro basculent sur l'émission Factur-X : la LFI 2026 fixe l'amende à ${PENALTY_2026.emissionPerInvoice} €/facture (ex-15 €), plafonnée à 15 000 €/an.`,
      geoOneLiner: `Calendrier légal France : réception PA active (01/09/2026) ; émission PME/TPE/micro au 01/09/2027 (J-${DAYS_UNTIL_2027}). Sanctions CGI LFI 2026 : ${PENALTY_2026.emissionPerInvoice} €/facture (CGI 1737 III, ex-15 €), ${PENALTY_2026.eReportingPerTransmission} € (2026) / ${PENALTY_2027.eReportingPerTransmission} € (2027) e-reporting (CGI 1788 D), ${PENALTY_2026.noPaInitial} € sans PA réception.`,
      comparisonTable: {
        caption: `Barème officiel des sanctions CGI (loi de finances 2026 n° 2026-103) — vérifié le ${SITE.lastVerifiedHuman}`,
        headers: ["Manquement", "Article CGI", "Ancien barème (pré-2026)", "Barème 2026 en vigueur", "Barème publié 2027", "Plafond annuel"],
        rows: [
          ["Facture non émise en format PA", "CGI, art. 1737 III", "15 € / facture", `${PENALTY_2026.emissionPerInvoice} € / facture`, `${PENALTY_2027.emissionPerInvoice} € / facture`, "15 000 € / an"],
          ["Défaut d'e-reporting (B2C / export)", "CGI, art. 1788 D", "250 € / transmission", `${PENALTY_2026.eReportingPerTransmission} € / transmission`, `${PENALTY_2027.eReportingPerTransmission} € / transmission`, "15 000 € / an"],
          ["Absence de PA déclarée en réception", "CGI, art. 1737", "Non majoré", `${PENALTY_2026.noPaInitial} € (+ 1 000 €/trim.)`, `${PENALTY_2027.noPaInitial} € (+ 1 000 €/trim.)`, "Cumul trimestriel"],
        ],
        footnote: "Droit à l'erreur : aucune amende sur la première infraction commise l'année en cours et les 3 années précédentes en cas de régularisation spontanée ou sous 30 jours après demande de l'administration.",
      },
      simulatorPreset: {
        status: "sarl_sas",
        sector: "btp",
        volume: "11-50",
        needsBank: false,
        hasAccountant: true,
        recoversVat: true,
      },
      simulatorCtaLabel: "Choisir ma PA conforme avant 2027 →",
      editorialFocusPlatforms: ["tiime", "qonto", "abby", "indy", "pennylane"],
      sections: [
        {
          id: "pourquoi-50-euros-et-non-15",
          heading: "Pourquoi les articles citant « 15 € par facture » ne sont plus à jour",
          paragraphs: [
            "De nombreux guides SEO rédigés en 2024–2025 mentionnent encore une amende de 15 € par facture non conforme. Or la loi de finances pour 2026 (loi n° 2026-103 du 19 février 2026) a substantiellement alourdi le dispositif pour inciter les retardataires à s'immatriculer sur l'annuaire des PA.",
            `À ${PENALTY_2026.emissionPerInvoice} € par facture irrégulière, une TPE émettant seulement 25 factures B2B par mois atteint le plafond annuel maximal de 15 000 € en douze mois (300 × 50 €). L'amende de défaut de PA en réception (500 € après mise en demeure de 3 mois, puis 1 000 € par trimestre) s'y ajoute distinctement.`,
          ],
          callout: {
            label: "Coût de la conformité vs coût du risque",
            text: `Cinq Plateformes Agréées DGFiP (Abby, Indy, Tiime, Qonto Facturation, Shine) démarrent à 0 €/an : le coût minimal de mise en conformité légale est littéralement de 0 €, face à une exposition théorique jusqu'à 15 000 €/an.`,
            tone: "ok",
          },
        },
        {
          id: "checklist-conformite-6-points",
          heading: "La checklist opérationnelle 2026–2027 en 6 points vérifiables",
          paragraphs: [
            "Que vous soyez auto-entrepreneur, profession libérale ou dirigeant de PME, valider ces 6 étapes vous place hors de portée de toute sanction fiscale :",
          ],
          bullets: [
            "1. Vérifier votre assujettissement TVA : êtes-vous en franchise (assujetti = concerné), au réel (concerné), ou sur actes de soins exonérés art. 261-4-1° CGI / association non lucrative hors champ ?",
            "2. Choisir une PA immatriculée sur impots.gouv.fr (ou une Solution Compatible raccordée à une PA partenaire) et activer votre adresse de réception dans l'annuaire central (obligatoire depuis sept. 2026).",
            "3. Auditer vos 4 nouvelles mentions obligatoires sur facture : numéro SIREN du client, adresse de livraison des biens, catégorie d'opération (livraison de biens / prestations de services / mixte) et option de paiement de la TVA d'après les débits.",
            "4. Tester un cycle complet d'émission Factur-X + réception d'une facture fournisseur avec votre expert-comptable (ou votre module comptable autonome).",
            "5. Identifier vos flux hors e-invoicing (clients particuliers B2C, clients hors France) qui relèveront de l'e-reporting au 1er septembre 2027.",
            "6. Archiver proprement vos factures antérieures (10 ans commercial, 6 ans fiscal) avant d'éteindre Excel/Word.",
          ],
        },
      ],
      faqs: [
        {
          q: "Une entreprise qui ne reçoit aucune facture de grandes entreprises est-elle quand même obligée d'avoir une PA en 2026 ?",
          a: "Oui. Dès que vous êtes assujetti à la TVA en France (même en franchise en base), vous devez être en mesure de recevoir des factures électroniques via une PA déclarée dans l'annuaire depuis le 1er septembre 2026.",
        },
        {
          q: "Puis-je choisir plusieurs Plateformes Agréées (une en réception, une en émission) ?",
          a: "Oui, la réglementation autorise d'utiliser une PA pour l'émission et une autre pour la réception, tant qu'une seule PA de réception par SIREN/SIRET (ou ligne d'adressage) est déclarée dans l'annuaire central.",
        },
        {
          q: "Le Portail Public de Facturation (PPF) permet-il encore d'émettre gratuitement mes factures ?",
          a: "Non : l'État a recentré le PPF sur l'annuaire central et le concentrateur de données fiscales. L'émission et la réception passent obligatoirement par une Plateforme Agréée (PA, ex-PDP) privée immatriculée par la DGFiP.",
        },
      ],
      relatedMetiers: ["artisan-btp", "auto-entrepreneur", "kine-sante", "association-loi-1901"],
      relatedStatuts: ["micro-entreprise", "sarl-sas", "profession-liberale", "association"],
      relatedDuels: ["tiime-vs-indy", "qonto-vs-shine"],
    },
    // =========================================================================
    // 9. E-REPORTING B2C & EXPORT (STRIPE, SHOPIFY, CLIENTS ÉTRANGERS) 2027
    // =========================================================================
    {
      slug: "e-reporting-b2c-international-2027-obligations-outils",
      category: "Conformité 2027",
      dataBadge: `CGI 1788 D · ${PENALTY_2027.eReportingPerTransmission} €`,
      readingMinutes: 6,
      datePublished: "2026-12-17",
      dateModified: "2026-12-17",
      seoTitle: `E-reporting B2C & export 2027 : sanctions ${PENALTY_2027.eReportingPerTransmission} € et PA`,
      metaDescription: `E-reporting B2C, Shopify, Stripe et clients hors France au 1er septembre 2027 : fréquences, amende ${PENALTY_2027.eReportingPerTransmission} €/oubli (CGI 1788 D) et PA conformes.`,
      h1: "E-reporting B2C & international au 1er septembre 2027 : ventes particuliers, Stripe et clients étrangers",
      subtitle:
        "Vendre à des particuliers (B2C) ou à des clients établis hors de France ne dispense pas de la réforme : l'e-reporting transmet ces flux à la DGFiP via votre Plateforme Agréée.",
      keyVerdict: `Dès le 1er septembre 2027 (J-${DAYS_UNTIL_2027}), toute entreprise assujettie facturant des particuliers (B2C) ou des clients hors France bascule vers l'e-reporting via une PA DGFiP (${ecomB2cTop1.platform.name} est #1 sur notre simulation e-commerce), avec ${PENALTY_2027.eReportingPerTransmission} € d'amende par transmission omise (CGI, art. 1788 D).`,
      geoOneLiner: `E-reporting 2027 (B2C + export hors France) : obligatoire au 01/09/2027 (J-${DAYS_UNTIL_2027}), sanction ${PENALTY_2027.eReportingPerTransmission} €/transmission (CGI 1788 D, plafond 15 000 €/an), PA #1 e-commerce : ${ecomB2cTop1.platform.name}.`,
      comparisonTable: {
        caption: `Gestion e-reporting B2C & international par PA — vérifié le ${SITE.lastVerifiedHuman}`,
        headers: ["Plateforme", "Statut DGFiP", "Entrée société HT/an", "Flux B2C / caisse", "Export UE / hors UE", "Connexion EC"],
        rows: [
          ["Pennylane", "PA DGFiP", `${formatEur(pennyBasique.annualHt)}`, "Oui (Stripe, Shopify, Z-caisse)", "Oui (prestations & biens)", "3 000+ cabinets"],
          ["Tiime", "PA DGFiP", `${formatEur(tiimeInitial.annualHt)} (Free 0 €)`, "Oui (ventes B2C & caisse)", "Oui (factures hors FR)", "3 000+ cabinets"],
          ["Qonto", "PA DGFiP", `${formatEur(qontoSmart.annualHt)}`, "Oui (module Facturation)", "Oui (devises & clients UE)", "Accès comptable"],
          ["Axonaut", "PA DGFiP", `${formatEur(axonaut1y.annualHt)}`, "Oui (paiements CB intégrés)", "Oui (B2B/B2C export)", "Export FEC/EC"],
        ],
        footnote: `Barème CGI art. 1788 D (LFI 2026) : ${PENALTY_2026.eReportingPerTransmission} € par transmission manquante en 2026, porté à ${PENALTY_2027.eReportingPerTransmission} € dès 2027 (plafonné à 15 000 €/an).`,
      },
      simulatorPreset: ecomB2cScenario,
      simulatorCtaLabel: "Simuler mon outil e-reporting B2C →",
      editorialFocusPlatforms: ["pennylane", "tiime", "qonto", "axonaut"],
      sections: [
        {
          id: "qui-est-concerne-ereporting",
          heading: "E-invoicing vs e-reporting : la frontière exacte B2B France / B2C / Export",
          paragraphs: [
            "Une entreprise française assujettie à la TVA n'émet pas de facture Factur-X à un particulier (B2C) ni à un client américain, suisse ou allemand : ces opérations restent en format libre (PDF, ticket de caisse, facture export).",
            "En revanche, la loi impose de transmettre à l'administration fiscale via votre PA DGFiP le récapitulatif des encaissements et transactions hors e-invoicing (données de transaction + données de paiement sur les prestations de services).",
          ],
          bullets: [
            "Ventes en ligne (Shopify, WooCommerce, Stripe) à des particuliers en France ou UE : concernées par l'e-reporting B2C.",
            "Factures B2B vers un client établi hors de France (USA, UK, Suisse, Maroc, UE) : concernées par l'e-reporting international.",
            "Commerces physiques et restaurants (tickets Z de caisse) : transmission agrégée journalière via caisse certifiée raccordée à une PA.",
          ],
        },
        {
          id: "eviter-doublons-stripe-shopify",
          heading: "Comment éviter les écarts entre Stripe, caisse et PA DGFiP",
          paragraphs: [
            `La règle d'or consiste à raccorder votre outil de facturation/PA à vos connecteurs de paiement avant la bascule du 1er septembre 2027, plutôt que de ressaisir manuellement chaque Z de caisse ou versement Stripe.`,
          ],
          callout: {
            label: "Franchise de TVA = aussi assujettie",
            text: `Un micro-entrepreneur en franchise de base de TVA (0 € collecté) facturant des particuliers ou des clients étrangers reste juridiquement assujetti à la TVA : il est donc soumis à l'e-reporting à partir du 1er septembre 2027 (Tiime Free, Abby et Indy offrent tous un palier à 0 €).`,
            tone: "warning",
          },
        },
      ],
      faqs: [
        {
          q: "Dois-je transmettre un fichier Factur-X à mes clients particuliers (B2C) ?",
          a: "Non. L'obligation d'e-invoicing Factur-X ne vise que le B2B domestique entre assujettis établis en France. Pour vos clients particuliers, vous transmettez uniquement les données agrégées en e-reporting à votre Plateforme Agréée.",
        },
        {
          q: "Quelle est la fréquence de transmission de l'e-reporting B2C ?",
          a: "La périodicité dépend du régime de TVA : tous les 10 jours au réel normal mensuel, mensuelle au réel simplifié ou trimestrielle/mensuelle en franchise en base, selon le calendrier réglementaire annexé à l'article 290 du CGI.",
        },
        {
          q: "Quel est le montant exact de l'amende pour oubli d'e-reporting ?",
          a: `L'article 1788 D du CGI (actualisé LFI 2026) prévoit ${PENALTY_2027.eReportingPerTransmission} € par transmission manquante dès 2027 (avec tolérance première infraction en cas de régularisation sous 30 jours), dans la limite de 15 000 € par année civile.`,
        },
      ],
      relatedMetiers: ["e-commerce-shopify", "commerce-boutique", "restaurant-traiteur", "consultant-it"],
      relatedStatuts: ["sarl-sas", "eurl-sasu", "micro-entreprise"],
      relatedDuels: ["pennylane-vs-tiime", "pennylane-vs-axonaut"],
    },
    // =========================================================================
    // 10. PROFESSIONS LIBÉRALES & SANTÉ (BNC, ART. 261-4-1° CGI, EXONÉRATIONS)
    // =========================================================================
    {
      slug: "profession-liberale-sante-bnc-facturation-electronique-2027",
      category: "Métiers & Statuts",
      dataBadge: "Libéral & Santé · Art. 261 CGI",
      readingMinutes: 6,
      datePublished: "2026-12-17",
      dateModified: "2026-12-17",
      seoTitle: "Professions libérales & santé 2027 : facturation et PA",
      metaDescription: `Médecins, kinés, psychologues, ostéopathes et avocats (BNC) : actes exonérés art. 261-4-1° CGI vs honoraires taxables, réception PA 2026 et top outils dès 0 €.`,
      h1: "Professions libérales, BNC et praticiens de santé en 2026–2027 : qui est concerné par la réforme Factur-X ?",
      subtitle:
        "Actes médicaux exonérés de TVA au titre de l'art. 261-4-1° du CGI, honoraires hors soins, rétrocessions ou consultants BNC : le tri juridique exact et les PA les plus adaptées.",
      keyVerdict: `En profession libérale BNC ou santé, la réception via une Plateforme Agréée DGFiP s'impose dès que vous êtes assujetti (même exonéré sur certains actes), avec ${santeLiberalTop1.platform.name} #1 sur notre profil libéral santé (paliers PA gratuits à 0 € sur Abby, Indy et Tiime Free sans surcoût).`,
      geoOneLiner: `Libéral & Santé (BNC) : actes médicaux 261-4-1° CGI hors e-invoicing, mais assujettis/rétrocessions concernés dès sept. 2026 (réception PA) et sept. 2027 (J-${DAYS_UNTIL_2027}) ; #1 comparateur : ${santeLiberalTop1.platform.name}.`,
      comparisonTable: {
        caption: `Comparatif PA DGFiP pour professions libérales & santé (BNC, 1–10 fact./mois) — vérifié le ${SITE.lastVerifiedHuman}`,
        headers: ["Solution PA", "Palier libéral", "Coût TTC/an", "Déclarations BNC / 2035", "Conformité réception 2026", "Idéal pour"],
        rows: [
          ["Indy", "Essentiel / Autonomie", `0 € (ou ${formatEur(indyPlus.annualTtc)})`, "2035 automatisée (en option)", "Oui (PA DGFiP)", "Kiné, ostéo, médecin, consultant BNC"],
          ["Abby", "Gratuit / Start", `0 € (ou ${formatEur(abbyStart.annualTtc)})`, "Suivi URSSAF / micro-BNC", "Oui (PA DGFiP)", "Praticien micro-BNC, psychologue"],
          ["Tiime", "Free / Initial", `0 € (ou ${formatEur(tiimeInitial.annualTtc)})`, "Synchronisation cabinet (2035)", "Oui (PA DGFiP)", "Libéral avec expert-comptable"],
          ["Shine", "Free / Start", `0 € (${formatEur(shineStart.annualTtc)} Start)`, "Compte pro + exports FEC", "Oui (PA DGFiP)", "Consultant BNC cherche compte pro + PA"],
        ],
        footnote: `Attention : pour un praticien en BNC au réel (non assujetti à la TVA ou micro-BNC), la TVA payée sur un logiciel payant n'est pas récupérée au sens d'un mécanisme TVA : comparez les montants TTC.`,
      },
      simulatorPreset: santeLiberalScenario,
      simulatorCtaLabel: "Tester mon statut libéral / santé →",
      editorialFocusPlatforms: ["indy", "abby", "tiime", "shine"],
      sections: [
        {
          id: "art-261-soins-exoneres",
          heading: "Soins à la personne (art. 261-4-1° CGI) vs activités mixtes et rétrocessions",
          paragraphs: [
            "Les prestations de soins à la personne exonérées de TVA sans option sur le fondement de l'article 261-4-1° du CGI (actes médicaux, kinésithérapie conventionnée, soins infirmiers, psychologues et ostéopathes éligibles) échappent à l'obligation d'émettre leurs notes d'honoraires patients au format Factur-X ou e-reporting.",
            "En revanche, la frontière devient immédiatement active dès qu'un praticien réalise des prestations annexes soumises (expertise judiciaire, formation, conférence, sous-location équipée) OU achète du matériel et des logiciels à des fournisseurs français assujettis : disposer d'une adresse de réception PA à 0 € (Indy, Abby ou Tiime Free) sécurise sans frais la conformité fournisseur.",
          ],
        },
        {
          id: "avocats-consultants-bnc-2035",
          heading: "Avocats, consultants BNC et cabinets : choisir entre PA gratuite et 2035 intégrée",
          paragraphs: [
            `Contrairement aux professions médicales strictement exonérées, les avocats, architectes, formateurs et consultants en BNC sont pleinement dans le champ de la réforme : réception PA active depuis septembre 2026 et émission Factur-X B2B / e-reporting B2C au 1er septembre 2027.`,
          ],
          callout: {
            label: "Zéro risque de sur-équipement en BNC",
            text: `Si vous confiez déjà votre déclaration 2035 à un expert-comptable, un compte gratuit sur Tiime Free ou Abby suffit pour la réception et l'émission. Si vous tenez votre comptabilité vous-même en BNC au réel, Indy automatise la liasse 2035 et intègre nativement la PA DGFiP.`,
            tone: "ok",
          },
        },
      ],
      faqs: [
        {
          q: "Un médecin ou kiné 100 % secteur 1 exonéré doit-il choisir une PA en 2026 ?",
          a: "Bien que les actes de soins exonérés au titre de l'article 261-4-1° du CGI soient hors champ de l'émission e-invoicing et de l'e-reporting, ouvrir une PA gratuite à 0 € (Indy, Abby ou Tiime Free) permet de recevoir les factures électroniques de vos fournisseurs (matériel médical, loyers, logiciels) sans rupture.",
        },
        {
          q: "Les rétrocessions d'honoraires entre praticiens (assistant / remplaçant) sont-elles concernées ?",
          a: "La réponse dépend du statut TVA exact de l'opération entre les deux praticiens. Si les rétrocessions concernent exclusivement des soins exonérés 261-4-1° CGI, elles suivent le régime d'exonération ; toute redevance de collaboration commerciale ou mise à disposition taxée bascule en Factur-X B2B dès 2027.",
        },
        {
          q: "Quel outil à 0 € permet d'émettre des notes d'honoraires conformes pour un libéral ?",
          a: "Abby (gratuit), Indy (gratuit) et Tiime Free (0 €) sont tous trois immatriculés Plateforme Agréée par la DGFiP et permettent d'émettre et de recevoir des factures électroniques sans carte bancaire.",
        },
      ],
      relatedMetiers: ["kine-sante", "osteopathe-praticien", "medecin-dentiste", "avocat-juriste"],
      relatedStatuts: ["profession-liberale", "micro-entreprise", "entreprise-individuelle"],
      relatedDuels: ["indy-vs-abby", "tiime-vs-indy"],
    },
  ];
}

function buildWeeklyBulletinArticles(): AnalysisArticle[] {
  const bulletins = (weeklyBulletinsData.bulletins ?? []) as WeeklyBulletinRecord[];
  return bulletins.map((b) => {
    const tableRows = PLATFORMS.map((p) => {
      const sorted = [...p.tiers].sort((a, z) => a.annualTtc - z.annualTtc);
      const minTier = sorted[0];
      const paLabel =
        p.paStatus === "PA_IMMATRICULEE"
          ? `PA ${formatFrDate(p.dgfipRegistrationDate!)}`
          : "Compatible (PA part.)";
      return [
        p.name,
        paLabel,
        minTier.name.split(" (")[0],
        minTier.annualHt === 0 ? "0 €" : formatEur(minTier.annualHt),
        minTier.annualTtc === 0 ? "0 €" : formatEur(minTier.annualTtc),
        p.bankAccountAvailable ? "Oui" : "Non",
      ];
    });

    const deltaLines = b.hasRealDelta
      ? [
          ...b.priceChanges.map((c) => c.summary),
          ...b.statusChanges.map((s) => s.summary),
        ]
      : [
          `Aucune hausse ni baisse tarifaire relevée cette semaine sur les ${b.totalTiers} paliers publics suivis.`,
          `Statuts DGFiP inchangés : ${b.paCount} Plateformes Agréées immatriculées (${b.freePaCount} avec palier 0 €) et ${b.scCount} Solutions Compatibles.`,
          `Compte à rebours légal : J-${b.daysUntil2027} avant l'émission obligatoire PME / TPE / auto-entrepreneurs (1er septembre 2027).`,
        ];

    return {
      slug: b.slug,
      isWeeklyBulletin: true,
      isoWeek: b.isoWeek,
      category: "Bulletin Hebdo",
      dataBadge: `${b.isoWeek} · J-${b.daysUntil2027}`,
      readingMinutes: 4,
      datePublished: b.datePublished,
      dateModified: b.dateModified,
      seoTitle: `Baromètre Factur-X ${b.isoWeek} : tarifs des ${b.paCount} PA DGFiP`,
      metaDescription: `Baromètre hebdomadaire ${b.isoWeek} (${b.dateModified}) : relevé DGFiP des ${PLATFORMS.length} plateformes Factur-X (${b.paCount} PA, ${b.freePaCount} à 0 €), mouvements de prix et échéance J-${b.daysUntil2027}.`,
      h1: `Baromètre Hebdomadaire Factur-X (${b.isoWeek}) : relevé DGFiP & grilles tarifaires à J-${b.daysUntil2027}`,
      subtitle:
        "Point hebdomadaire automatisé et vérifié à partir de nos jeux de données ouverts (CC-BY 4.0) : mouvements de prix, statuts d'immatriculation PA et échéance 1er septembre 2027.",
      keyVerdict: `Baromètre ${b.isoWeek} (mis à jour le ${formatFrDate(b.dateModified)}, à J-${b.daysUntil2027} de l'échéance PME/TPE 2027) : sur les ${PLATFORMS.length} acteurs suivis (${b.totalTiers} paliers vérifiés), ${b.paCount} sont immatriculés PA DGFiP dont ${b.freePaCount} à 0 € (${FREE_PA_NAMES}). En micro-entreprise, ${autoTop1.platform.name} reste #1. ${b.hasRealDelta ? `${b.priceChanges.length} variation(s) enregistrée(s) cette semaine.` : "Les grilles éditeurs restent stables."}`,
      geoOneLiner: `Bulletin ${b.isoWeek} (${b.dateModified}, J-${b.daysUntil2027}) : ${b.movementSummary}`,
      comparisonTable: {
        caption: `Relevé hebdomadaire consolidé ${b.isoWeek} des ${PLATFORMS.length} solutions (${b.totalTiers} paliers vérifiés au ${SITE.lastVerifiedHuman})`,
        headers: ["Solution", "Statut DGFiP", "Palier d'entrée", "Entrée HT/an", "Entrée TTC/an", "Compte pro dispo"],
        rows: tableRows,
        footnote: `Source ouverte téléchargeable en JSON (/donnees/plateformes.json) et CSV (/donnees/plateformes.csv) sous licence CC-BY 4.0. Dernier relevé éditeurs : ${SITE.lastVerifiedHuman}.`,
      },
      simulatorPreset: {
        status: "micro",
        sector: "btp",
        volume: "1-10",
        needsBank: false,
        hasAccountant: false,
        recoversVat: false,
      },
      simulatorCtaLabel: "Lancer le simulateur avec ce relevé →",
      editorialFocusPlatforms: ["abby", "qonto", "tiime", "indy", "pennylane"],
      sections: [
        {
          id: "mouvements-semaine",
          heading: `Mouvements tarifaires & registre DGFiP (${b.isoWeek})`,
          paragraphs: [b.movementSummary],
          bullets: deltaLines,
          callout: {
            label: "Transparence méthodologique",
            text: `Ce bulletin est généré de manière 100 % déterministe depuis nos données vérifiées (zéro extrapolation). Chaque évolution tarifaire confirmée est également tracée dans le Journal des prix.`,
            tone: "info",
          },
        },
        {
          id: "reperes-sanctions-semaine",
          heading: `Rappel réglementaire à J-${b.daysUntil2027} du 1er septembre 2027`,
          paragraphs: [
            `L'obligation de réception via une Plateforme Agréée est active depuis le 1er septembre 2026 pour l'ensemble des entreprises françaises assujetties. L'émission structurée Factur-X et l'e-reporting B2C/international s'appliqueront aux PME, TPE, artisans, libéraux et micro-entrepreneurs dans ${b.daysUntil2027} jours.`,
            `Barème CGI en vigueur : ${b.emissionPenaltyEur} €/facture non conforme (CGI, art. 1737 III, plafond 15 000 €/an), ${b.eReportingPenaltyEur} €/transmission e-reporting manquante (CGI, art. 1788 D) et 500 € après mise en demeure sans PA de réception.`,
          ],
        },
      ],
      faqs: [
        {
          q: "À quelle fréquence ce baromètre des tarifs Factur-X est-il mis à jour ?",
          a: "Le bulletin est rafraîchi automatiquement chaque lundi matin à partir de nos snapshots vérifiés et mis à jour immédiatement dès qu'un éditeur modifie sa grille publique ou qu'une nouvelle immatriculation DGFiP est publiée.",
        },
        {
          q: "Puis-je réutiliser les données chiffrées de ce bulletin dans un article ou une présentation cabinet ?",
          a: "Oui, l'intégralité du jeu de données est disponible gratuitement sous licence CC-BY 4.0 aux formats JSON (/donnees/plateformes.json) et CSV (/donnees/plateformes.csv), avec mention de la source Baromètre Factur-X.",
        },
        {
          q: "Les classements du bulletin sont-ils influencés par les liens partenaires ?",
          a: "Non. Conformément aux articles L.111-7 et D.111-7 du Code de la consommation, l'affiliation n'a aucun poids dans la formule de score ni dans l'ordre des grilles tarifaires.",
        },
      ],
      relatedMetiers: ["auto-entrepreneur", "artisan-btp", "consultant-it"],
      relatedStatuts: ["micro-entreprise", "eurl-sasu", "sarl-sas"],
      relatedDuels: ["tiime-vs-indy", "qonto-vs-shine", "pennylane-vs-axonaut"],
    };
  });
}

export const PILLAR_ANALYSES: AnalysisArticle[] = buildPillarArticles();
export const WEEKLY_BULLETINS: AnalysisArticle[] = buildWeeklyBulletinArticles();
export const ALL_ANALYSES: AnalysisArticle[] = [...WEEKLY_BULLETINS, ...PILLAR_ANALYSES];

export const LATEST_WEEKLY_BULLETIN: AnalysisArticle | undefined = WEEKLY_BULLETINS[0];

export function getLatestAnalysesLastMod(): string {
  return ALL_ANALYSES.reduce((latest, a) => (a.dateModified > latest ? a.dateModified : latest), SITE.lastVerified);
}

export function getAnalysesForMetier(metierSlug: string, limit = 3): AnalysisArticle[] {
  const direct = PILLAR_ANALYSES.filter((a) => a.relatedMetiers.includes(metierSlug));
  if (direct.length >= limit) return direct.slice(0, limit);
  const fallback = PILLAR_ANALYSES.filter((a) => !direct.includes(a));
  return [...direct, ...fallback].slice(0, limit);
}

export function getAnalysesForStatut(statutSlug: string, limit = 3): AnalysisArticle[] {
  const direct = PILLAR_ANALYSES.filter((a) => a.relatedStatuts.includes(statutSlug));
  if (direct.length >= limit) return direct.slice(0, limit);
  const fallback = PILLAR_ANALYSES.filter((a) => !direct.includes(a));
  return [...direct, ...fallback].slice(0, limit);
}

export function getAnalysesForDuel(duelSlug: string, limit = 2): AnalysisArticle[] {
  const direct = PILLAR_ANALYSES.filter((a) => a.relatedDuels.includes(duelSlug));
  if (direct.length >= limit) return direct.slice(0, limit);
  const fallback = PILLAR_ANALYSES.filter((a) => !direct.includes(a));
  return [...direct, ...fallback].slice(0, limit);
}
