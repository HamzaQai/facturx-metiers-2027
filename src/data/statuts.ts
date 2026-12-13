import type { LegalStatus, SectorId } from "./platforms.ts";

export interface StatutGuide {
  slug: string;
  statusId: LegalStatus;
  name: string;
  shortName: string;
  headline: string;
  metaDescription: string;
  directAnswer: string;
  defaultSector: SectorId;
  defaultNeedsBank: boolean;
  defaultHasAccountant: boolean;
  keyObligations: string[];
  commonTraps: string[];
  recommendedSetup: string;
  faqs: { q: string; a: string }[];
}

export const STATUT_GUIDES: StatutGuide[] = [
  {
    slug: "micro-entreprise",
    statusId: "micro",
    name: "Micro-entreprise / Auto-entrepreneur",
    shortName: "Micro-entreprise",
    headline: "Plateforme Agréée Factur-X pour Auto-entrepreneur & Micro-entreprise (2026-2027)",
    metaDescription: "Micro-entreprise en franchise de TVA : êtes-vous concerné par la facture électronique 2027 ? Comparatif vérifié des PA gratuites à 0 € (Tiime, Indy, Abby, Shine).",
    directAnswer: "Oui, tous les auto-entrepreneurs sont concernés, même en franchise en base de TVA (art. 293 B du CGI). L'obligation de réception via une Plateforme Agréée est active depuis le 1er septembre 2026, et l'obligation d'émission Factur-X + e-reporting B2C entre en vigueur le 1er septembre 2027. Des PA officielles gratuites à 0 €/an (Indy, Tiime, Abby, Qonto Facturation) couvrent l'essentiel sans abonnement.",
    defaultSector: "it_freelance",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    keyObligations: [
      "Réception des factures fournisseurs (électricité, télécom, logiciels, grossistes) via une PA depuis le 1er septembre 2026.",
      "Émission obligatoire en format structuré (Factur-X / UBL / CII) pour tout client professionnel établi en France dès le 1er septembre 2027.",
      "E-reporting obligatoire dès le 1er septembre 2027 pour les ventes aux particuliers (B2C) et clients étrangers (UE / hors UE).",
      "Conservation obligatoire du livre des recettes et des mentions légales (SIREN client, adresse de livraison, catégorie d'opération).",
    ],
    commonTraps: [
      "Croire que la mention « TVA non applicable, art. 293 B du CGI » dispense de la réforme : faux, le micro-entrepreneur reste fiscalement assujetti à la TVA.",
      "Continuer à envoyer un PDF classique généré sous Word/Excel/Canva après le 1er septembre 2027 : un PDF simple n'est plus une facture légale en B2B France.",
      "Payer 25 €/mois un logiciel surdimensionné alors que plusieurs PA immatriculées DGFiP offrent l'émission/réception illimitée à 0 €.",
    ],
    recommendedSetup: "Si vous voulez un compte pro + PA à 0 €, Indy Essentiel (0 €) est redoutable. Si vous voulez la déclaration URSSAF intégrée, Abby (0 € à 9 € HT/mois) ou Freebe (150 € TTC/an) dominent. Si vous gardez votre banque actuelle pour 0 €, Tiime Free ou Abby Basique suffisent immédiatement.",
    faqs: [
      {
        q: "Un auto-entrepreneur sans TVA doit-il choisir une Plateforme Agréée en 2027 ?",
        a: "Oui. La DGFiP confirme que les micro-entreprises bénéficiant de la franchise en base de TVA sont assujetties à la TVA au sens de la réforme : réception obligatoire depuis le 1er septembre 2026 et émission / e-reporting obligatoires le 1er septembre 2027.",
      },
      {
        q: "Existe-t-il vraiment une Plateforme Agréée 100 % gratuite pour auto-entrepreneur ?",
        a: "Oui. Au 13 décembre 2026, Tiime Free, Indy Essentiel, Abby Basique, Qonto Facturation et Shine Free proposent tous l'accès à une Plateforme Agréée immatriculée DGFiP à 0 €/mois (vérifiez simplement les quotas de virements ou d'options annexes).",
      },
    ],
  },
  {
    slug: "entreprise-individuelle",
    statusId: "ei",
    name: "Entreprise Individuelle (EI au réel)",
    shortName: "Entreprise Individuelle",
    headline: "Quelle Plateforme Agréée Factur-X pour une Entreprise Individuelle (EI au réel) ?",
    metaDescription: "Comparatif vérifié des Plateformes Agréées DGFiP pour Entreprise Individuelle (BIC/BNC au réel) : gestion TVA, 2035/2031, compte pro et coûts réels TTC.",
    directAnswer: "En Entreprise Individuelle au régime réel (BIC ou BNC), votre Plateforme Agréée doit non seulement émettre et recevoir en Factur-X, mais aussi alimenter proprement vos déclarations de TVA et votre liasse fiscale (2035 ou 2031). Indy Autonomie (22 € HT/mois) excelle sans expert-comptable, tandis que Tiime (dès 0 €) et Pennylane (dès 7 € HT/mois) dominent si vous travaillez avec un cabinet.",
    defaultSector: "btp",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    keyObligations: [
      "Réception active depuis le 1er septembre 2026 et émission Factur-X + e-reporting au 1er septembre 2027.",
      "Déclaration des données d'encaissement en prestations de services (TVA sur les encaissements).",
      "Séparation stricte du patrimoine professionnel (compte bancaire dédié recommandé) et archivage probant 10 ans.",
    ],
    commonTraps: [
      "Oublier de transmettre le statut « encaissée » sur les factures de prestations de services (obligatoire en e-invoicing pour le calcul de TVA exigible).",
      "Choisir un outil qui ne gère pas la synchronisation comptable avec votre AGA ou votre expert-comptable.",
    ],
    recommendedSetup: "Avec expert-comptable : Tiime (Free ou Smart 17,99 € HT/mois) ou Pennylane (dès 7 € HT/mois). Sans expert-comptable en BNC/BIC IR : Indy Autonomie (22 € HT/mois annuel, soit 316,80 € TTC/an) automatise TVA + 2035 + PA.",
    faqs: [
      {
        q: "Une EI soumise à la TVA doit-elle aussi faire de l'e-reporting ?",
        a: "Oui, pour toutes les ventes à des particuliers (B2C), les clients professionnels étrangers et les données d'encaissement des prestations de services soumises à la TVA sur les débits/encaissements.",
      },
    ],
  },
  {
    slug: "eurl-sasu",
    statusId: "eurl_sasu",
    name: "EURL / SASU (Société unipersonnelle)",
    shortName: "EURL / SASU",
    headline: "Comparatif Plateforme Agréée Factur-X pour EURL & SASU en 2027",
    metaDescription: "EURL ou SASU : quelle PA immatriculée DGFiP choisir entre Tiime, Pennylane, Indy, Qonto et Shine ? Prix réels TTC, synchro expert-comptable et compte pro.",
    directAnswer: "En EURL ou SASU, le choix de votre Plateforme Agréée dépend d'un critère décisif : avez-vous un expert-comptable externe ? Avec cabinet, Tiime (0 € à 17,99 € HT/mois) et Pennylane (7 € à 24 € HT/mois) éliminent 100 % des ressaisies comptables. En autonomie totale, Indy Autonomie Société (49 € HT/mois annuel) couvre PA + compte pro + bilan/2065.",
    defaultSector: "it_freelance",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    keyObligations: [
      "Toutes les EURL/SASU sont soumises à la réception depuis le 1er sept. 2026 et à l'émission/e-reporting au 1er sept. 2027.",
      "Intégration des mentions obligatoires 2027 : numéro SIREN du client, adresse de livraison, catégorie (biens / services / mixte), option TVA sur les débits.",
      "Réconciliation des factures d'achats fournisseurs reçues via PA avec le compte bancaire société.",
    ],
    commonTraps: [
      "Choisir une PA incompatible avec le logiciel de production de son expert-comptable (ce qui génère des surcoûts d'honoraires manuels).",
      "Confondre coût HT et trésorerie : même si la SASU récupère la TVA, vérifiez le coût réel de l'empilement banque pro + facturation + comptabilité.",
    ],
    recommendedSetup: "Demandez d'abord à votre expert-comptable s'il utilise Pennylane ou Tiime. Si vous pilotez seul votre SASU/EURL, comparez Indy Autonomie (49 € HT/mois) face à Qonto Basic (9 € HT/mois) + cabinet en ligne.",
    faqs: [
      {
        q: "Mon expert-comptable peut-il m'imposer une Plateforme Agréée ?",
        a: "Non, l'entreprise reste libre de choisir sa PA immatriculée. Toutefois, choisir une PA nativement connectée à l'outil de votre cabinet (Pennylane, Tiime, Qonto) évite des frais de ressaisie et accélère les clôtures TVA.",
      },
    ],
  },
  {
    slug: "sarl-sas",
    statusId: "sarl_sas",
    name: "SARL / SAS (TPE & PME multi-utilisateurs)",
    shortName: "SARL / SAS",
    headline: "Meilleure Plateforme Agréée Factur-X pour SARL & SAS (TPE / PME) en 2027",
    metaDescription: "TPE/PME en SARL ou SAS : comparatif des PA DGFiP multi-utilisateurs (Pennylane, Qonto, Tiime, Axonaut, Shine). Coûts TTC, circuits d'achat et CRM.",
    directAnswer: "Pour une SARL ou SAS avec associés ou salariés, une offre solo ne suffit plus : privilégiez les droits multi-utilisateurs, les cartes d'équipe, les bons de commande et les workflows d'approbation des factures fournisseurs. Pennylane (24 € à 79 € HT/mois), Qonto Essential (49 € HT/mois), Tiime Smart/Business (17,99–24,99 € HT/mois) et Axonaut (77,60 € HT/mois/utilisateur avec CRM/ERP) constituent le quatuor de tête.",
    defaultSector: "agence_services",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    keyObligations: [
      "Réception active depuis le 1er septembre 2026 pour les achats auprès de fournisseurs GE/ETI déjà passés à l'émission.",
      "Émission structurée (Factur-X, UBL ou CII) et gestion du cycle de vie des statuts (déposée, rejetée, approuvée, encaissée) dès le 1er septembre 2027.",
      "E-reporting obligatoire pour les ventes B2C, export et livraisons intracommunautaires.",
    ],
    commonTraps: [
      "Négliger le flux des factures entrantes (achats) : sans circuit de validation (bon à payer), une PME peut payer deux fois ou perdre le contrôle des rejets de factures.",
      "Sous-estimer le coût par utilisateur supplémentaire lors du passage à 5 ou 10 collaborateurs.",
    ],
    recommendedSetup: "PME de services/e-commerce avec expert-comptable : Pennylane Essentiel (24 € HT/mois) ou Qonto Essential (49 € HT/mois). PME commerciale ayant besoin d'un CRM + devis + gestion de projet unifié : Axonaut.",
    faqs: [
      {
        q: "Une PME peut-elle utiliser plusieurs Plateformes Agréées ?",
        a: "Oui, la loi autorise une entreprise à utiliser une PA pour ses ventes (ex. ERP/CRM) et une autre pour ses achats (ex. outil comptable), à condition de bien déclarer la PA de réception principale dans l'annuaire central (PPF).",
      },
    ],
  },
  {
    slug: "profession-liberale",
    statusId: "liberal",
    name: "Profession libérale (BNC réglementée ou non)",
    shortName: "Profession libérale",
    headline: "Plateforme Agréée Factur-X pour Professions Libérales (BNC, Santé, Droit, Conseil)",
    metaDescription: "Professions libérales BNC (avocats, médecins, kinés, architectes, consultants) : quelles obligations Factur-X 2027 et quelle PA choisir ?",
    directAnswer: "Les professions libérales non exonérées de TVA (avocats, architectes, consultants, formateurs) suivent intégralement le calendrier 2026-2027. Les professionnels de santé réalisant uniquement des actes exonérés (art. 261-4-1° CGI) sont hors champ pour leurs soins, mais restent concernés sur leurs recettes taxables (rétrocessions, expertises, ventes). Indy (0 € à 22 € HT/mois avec 2035) est la solution phare en BNC.",
    defaultSector: "sante_liberal",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    keyObligations: [
      "Distinguer les activités assujetties à la TVA (ou en franchise) des activités légalement exonérées sans droit à déduction (soins médicaux/paramédicaux).",
      "Gérer la déclaration 2035 (régime déclaration contrôlée) et le rapprochement encaissements/honoraires.",
      "Assurer la confidentialité des données clients/patients (le format Factur-X ne doit jamais exposer de données médicales sensibles).",
    ],
    commonTraps: [
      "Oublier que des recettes annexes (location de matériel, expertise judiciaire, formation) peuvent faire basculer partiellement un praticien dans le champ de la réforme.",
      "Payer un logiciel comptable société (bilan IS) alors qu'une compta de trésorerie BNC (2035) suffit.",
    ],
    recommendedSetup: "Sans cabinet : Indy (Essentiel 0 € pour la PA + compte pro, ou Autonomie 22 € HT/mois incluant la 2035). Avec expert-comptable : Tiime Free/Smart ou Pennylane Starter (7 € HT/mois).",
    faqs: [
      {
        q: "Un kiné ou médecin conventionné doit-il envoyer des Factur-X à ses patients ?",
        a: "Non. Les actes de soins médicaux et paramédicaux exonérés de TVA au titre de l'article 261-4-1° du CGI ne sont ni dans le champ de l'e-invoicing ni dans celui de l'e-reporting. En revanche, toute prestation non exonérée (expertises, formations, vente de produits) reste concernée.",
      },
    ],
  },
  {
    slug: "association",
    statusId: "association",
    name: "Association loi 1901",
    shortName: "Association",
    headline: "Facturation électronique 2027 pour les Associations loi 1901 : obligations et PA",
    metaDescription: "Associations loi 1901 : quand êtes-vous soumises à la facture électronique Factur-X 2027 ? Quelles Plateformes Agréées acceptent les associations ?",
    directAnswer: "Une association loi 1901 strictement non lucrative et non assujettie à la TVA n'est pas tenue d'émettre des factures électroniques ni de faire d'e-reporting. En revanche, dès qu'une association exerce une activité lucrative assujettie à la TVA (même en franchise en base ou sur un secteur sectorisé), elle suit le calendrier légal 2026-2027. Attention : Indy, Shine et Abby n'ouvrent pas leurs comptes standards aux associations — privilégiez Tiime, Qonto, Pennylane ou Henrri.",
    defaultSector: "agence_services",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    keyObligations: [
      "Auditer la fiscalité de l'association : gestion désintéressée non assujettie = hors champ ; secteur lucratif/TVA = obligation complète.",
      "Recevoir les factures électroniques de fournisseurs assujettis (ou via Chorus Pro pour les subventions/prestations publiques).",
      "Choisir une plateforme qui accepte statutairement les associations loi 1901 (beaucoup de néobanques les excluent).",
    ],
    commonTraps: [
      "Tenter d'ouvrir un compte pro Indy ou Shine pour une association alors que ces établissements limitent l'éligibilité aux entreprises commerciales/indépendants.",
      "Confondre reçu fiscal de don (Cerfa, hors champ) et facture de prestation commerciale (sponsoring, billetterie lucrative, formation).",
    ],
    recommendedSetup: "Pour une association cherchant une PA gratuite conforme à 0 € sans changer de banque : Tiime Free, Qonto Facturation (0 €) ou Henrri Pro (0 €). Si vous avez aussi besoin d'un compte associatif moderne + cartes : Qonto propose des offres éligibles aux associations.",
    faqs: [
      {
        q: "Les reçus fiscaux de dons d'une association passent-ils par une Plateforme Agréée ?",
        a: "Non. Les dons ouvrant droit à réduction d'impôt et les subventions pures hors champ TVA ne sont pas des factures commerciales et ne transitent pas par une PA.",
      },
    ],
  },
];
