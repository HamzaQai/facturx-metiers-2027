import type { InvoiceVolume, LegalStatus, SectorId } from "./platforms.ts";

export interface MetierProfile {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  sectorId: SectorId;
  defaultStatus: LegalStatus;
  defaultVolume: InvoiceVolume;
  defaultNeedsBank: boolean;
  defaultHasAccountant: boolean;
  metaDescription: string;
  /** Concise 45-65 word direct answer optimized for GEO (ChatGPT Search / Perplexity / Google AI Overviews) */
  geoDirectAnswer: string;
  /** Specific French fiscal/regulatory & operational requirements for this profession */
  specificRules: string[];
  /** Critical Factur-X / e-reporting nuances for this exact job */
  eReportingNuance: string;
  /** Concrete example scenario with real verified cost */
  concreteExample: string;
  /** Related profession slugs for clean internal linking */
  relatedSlugs: string[];
  faqs: { q: string; a: string }[];
}

export const METIERS_PART1: MetierProfile[] = [
  {
    slug: "artisan-btp",
    title: "Artisan BTP (gros œuvre & second œuvre)",
    shortTitle: "Artisan BTP",
    category: "BTP & Construction",
    sectorId: "btp",
    defaultStatus: "eurl_sasu",
    defaultVolume: "11-50",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    metaDescription: "Quelle Plateforme Agréée (PA) Factur-X choisir pour un artisan BTP en 2027 ? Autoliquidation sous-traitance, acomptes chantier, TVA 10 % et tarifs vérifiés.",
    geoDirectAnswer: "Un artisan BTP doit choisir une Plateforme Agréée DGFiP gérant les acomptes de chantier, les multi-taux de TVA (5,5 %, 10 %, 20 %), l'autoliquidation en sous-traitance (art. 283-2 nonies CGI) et Chorus Pro pour les marchés publics. Tiime (dès 0 € ou Smart 17,99 € HT/mois), Pennylane (dès 14 € HT/mois), Shine (dès 9 € HT/mois) et Henrri (0 € via PA partenaire) répondent le mieux aux chantiers.",
    specificRules: [
      "Gestion native des devis détaillés convertibles en factures d'acompte (30 % / 40 %) et factures de solde sans ressaisie.",
      "Support des taux de TVA réduits rénovation (5,5 % rénovation énergétique, 10 % travaux d'amélioration logement > 2 ans) et autoliquidation de TVA en sous-traitance BTP.",
      "Réception active depuis le 1er sept. 2026 des factures matériaux des négoces (Point.P, Rexel, Cedeo, BigMat — grandes entreprises déjà en émission).",
      "Accès mobile terrain pour scanner immédiatement les tickets carburant/fournitures et éviter la perte de TVA déductible.",
    ],
    eReportingNuance: "Les chantiers pour particuliers (B2C) ne passent pas en e-invoicing B2B mais déclenchent l'obligation d'e-reporting dès le 1er septembre 2027, en plus de la transmission des données d'encaissement pour la TVA sur les encaissements.",
    concreteExample: "Un artisan en EURL émettant 25 factures/mois avec expert-comptable dépense 0 € avec Tiime Free (si banque conservée) ou 259,06 € TTC/an avec Tiime Smart (compte pro + synchro bancaire + archivage probant).",
    relatedSlugs: ["plombier-chauffagiste", "electricien", "peintre-plaquiste", "menuisier-charpentier"],
    faqs: [
      {
        q: "Les factures en autoliquidation de sous-traitance BTP sont-elles soumises à Factur-X 2027 ?",
        a: "Oui. Une facture de sous-traitance BTP entre deux entreprises françaises établies en France reste dans le champ de l'e-invoicing B2B obligatoire via Plateforme Agréée, avec le code TVA autoliquidation (AE) dans le XML Factur-X.",
      },
      {
        q: "Comment recevoir les factures Point.P ou Rexel dès aujourd'hui ?",
        a: "Ces grands distributeurs sont des GE/ETI soumises à l'émission depuis le 1er septembre 2026. Il suffit d'activer votre Plateforme Agréée (y compris une offre gratuite comme Tiime Free ou Qonto Facturation) pour déclarer votre adresse de réception dans l'annuaire PPF.",
      },
    ],
  },
  {
    slug: "plombier-chauffagiste",
    title: "Plombier, chauffagiste & climaticien",
    shortTitle: "Plombier-chauffagiste",
    category: "BTP & Construction",
    sectorId: "btp",
    defaultStatus: "ei",
    defaultVolume: "11-50",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    metaDescription: "Plateforme Agréée Factur-X pour plombier-chauffagiste en 2027 : dépannage particuliers (e-reporting), TVA 5,5 % PAC, grossistes et prix réels TTC.",
    geoDirectAnswer: "Un plombier-chauffagiste cumule factures d'achats fréquentes chez les grossistes sanitaires (e-invoicing déjà actif depuis sept. 2026) et interventions rapides chez les particuliers (e-reporting dès sept. 2027). Tiime (0 € à 17,99 € HT/mois), Shine Start/Plus (9 € à 20 € HT/mois) et Henrri Pro (0 € avec TPE smartphone) s'imposent sur le terrain.",
    specificRules: [
      "Encaissement immédiat en fin d'intervention dépannage (lien CB ou TPE smartphone) relié à la facture.",
      "Ventilation précise main-d'œuvre / pièces détachées selon l'équipement et l'ancienneté du logement (> 2 ans) : TVA 5,5 % (rénovation énergétique éligible ex. pompe à chaleur), 10 % (entretien/amélioration), et 20 % (notamment fourniture et pose de chaudières à énergies fossiles depuis le 1er mars 2025).",
      "Scan photo instantané des bons de comptoir Cedeo / Richardson / Brossette pour ne perdre aucun justificatif.",
    ],
    eReportingNuance: "Les dépannages et remplacements chez les particuliers relèvent de l'e-reporting B2C (dès sept. 2027) ; les contrats d'entretien pour syndics, bailleurs sociaux et entreprises relèvent de l'e-invoicing B2B obligatoire via PA.",
    concreteExample: "Un plombier en EI réalisant 35 interventions/mois avec besoin de compte pro et dépôt de chèques choisit Shine Start à 129,60 € TTC/an ou Tiime Initial à 143,86 € TTC/an.",
    relatedSlugs: ["artisan-btp", "electricien", "peintre-plaquiste"],
    faqs: [
      {
        q: "Faut-il envoyer une facture Factur-X à un particulier pour un dépannage plomberie ?",
        a: "Non, le client particulier continue de recevoir un PDF classique (ou papier). En revanche, votre Plateforme Agréée devra transmettre les données de cette transaction B2C à la DGFiP via l'e-reporting à partir du 1er septembre 2027.",
      },
    ],
  },
  {
    slug: "electricien",
    title: "Électricien bâtiment, tertiaire & bornes IRVE",
    shortTitle: "Électricien",
    category: "BTP & Construction",
    sectorId: "btp",
    defaultStatus: "eurl_sasu",
    defaultVolume: "11-50",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    metaDescription: "Meilleure Plateforme Agréée Factur-X pour électricien en 2027 : facturation IRVE TVA 5,5 %, sous-traitance, grossistes Rexel/Sonepar et coûts TTC.",
    geoDirectAnswer: "Pour un électricien travaillant avec Rexel/Sonepar et facturant des chantiers résidentiels (IRVE TVA 5,5 %) ou tertiaires B2B, une Plateforme Agréée connectée à son expert-comptable évite des heures de pointage mensuel. Tiime (0 € à 17,99 € HT/mois), Pennylane (dès 14 € HT/mois) et Axonaut (si devis/CRM complexes) couvrent l'ensemble du cycle.",
    specificRules: [
      "Gestion des devis multi-postes (tableaux, appareillage, pose bornes IRVE à TVA 5,5 %) et avenants chantier.",
      "Réception automatisée des factures électroniques des distributeurs électriques (Rexel, Sonepar, Yes Electrique) déjà en émission depuis sept. 2026.",
      "Suivi des paiements sur factures tertiaires B2B à 30 ou 45 jours fin de mois.",
    ],
    eReportingNuance: "Les installations pour particuliers (tableaux, bornes IRVE) relèvent de l'e-reporting au 1er sept. 2027 ; la maintenance tertiaire et la sous-traitance BTP passent 100 % en e-invoicing B2B structuré.",
    concreteExample: "Une SASU d'électricité générale avec 30 factures/mois et un cabinet comptable opte pour Pennylane Basique (201,60 € TTC/an) ou Tiime Smart (259,06 € TTC/an).",
    relatedSlugs: ["artisan-btp", "plombier-chauffagiste", "peintre-plaquiste"],
    faqs: [
      {
        q: "Les factures fournisseurs Rexel ou Sonepar arrivent-elles automatiquement dans ma PA ?",
        a: "Oui, dès que votre SIREN est rattaché à votre Plateforme Agréée dans l'annuaire central (PPF), les factures émises par vos fournisseurs électriques arrivent directement dans votre tableau de bord achats.",
      },
    ],
  },
  {
    slug: "peintre-plaquiste",
    title: "Peintre en bâtiment, plaquiste & rénovation",
    shortTitle: "Peintre & Plaquiste",
    category: "BTP & Construction",
    sectorId: "btp",
    defaultStatus: "micro",
    defaultVolume: "1-10",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    metaDescription: "Plateforme Agréée Factur-X gratuite pour peintre en bâtiment et plaquiste : acomptes, TVA 10 %, devis sur mobile et comparatif vérifié 2027.",
    geoDirectAnswer: "Un peintre ou plaquiste en micro-entreprise (franchise de TVA) réalisant 5 à 15 chantiers par mois peut démarrer à 0 € sur Tiime Free (acomptes & multi-taux TVA inclus dès 0 €) ou Abby Basique (factures/devis simples en franchise ; passer sur Abby Plus dès l'assujettissement TVA/acomptes) ou Henrri Pro (0 €).",
    specificRules: [
      "Conversion rapide des devis en facture d'acompte (achat peintures/enduits) puis facture finale — vérifiez bien que votre formule gratuite inclut les acomptes (inclus chez Tiime Free et Henrri Pro ; option payante chez Abby).",
      "Suivi des seuils de franchise en base de TVA (37 500 € prestations / 85 000 € ventes de marchandises) et passage propre aux taux 10 % / 20 % dès dépassement.",
      "Application mobile simple pour éditer un devis directement après la visite de chantier.",
    ],
    eReportingNuance: "Même en micro-entreprise non assujettie à la collecte de TVA, vous devez déclarer vos ventes particuliers en e-reporting et facturer en format électronique structuré (Factur-X, UBL ou CII) vos clients pros (architectes, syndics, entreprises générales) au 1er sept. 2027.",
    concreteExample: "Un peintre auto-entrepreneur en franchise de TVA paie 0 € TTC/an avec Tiime Free (acomptes et multi-taux inclus) ou Abby Basique (facturation simple sans TVA), ou 129,60 € TTC/an avec Abby Start pour télédéclarer son URSSAF.",
    relatedSlugs: ["artisan-btp", "menuisier-charpentier", "auto-entrepreneur"],
    faqs: [
      {
        q: "Si je travaille surtout pour des particuliers, suis-je quand même obligé d'avoir une PA ?",
        a: "Oui. Dès le 1er sept. 2026 pour recevoir les factures de vos fournisseurs de peinture/matériaux, et dès le 1er sept. 2027 pour transmettre le récapitulatif de vos ventes particuliers (e-reporting).",
      },
    ],
  },
  {
    slug: "menuisier-charpentier",
    title: "Menuisier, charpentier & agenceur",
    shortTitle: "Menuisier & Charpentier",
    category: "BTP & Construction",
    sectorId: "btp",
    defaultStatus: "sarl_sas",
    defaultVolume: "11-50",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    metaDescription: "Comparatif Plateforme Agréée Factur-X pour menuisier et charpentier en 2027 : bons de commande bois, acomptes atelier, TVA 5,5 % et coûts TTC.",
    geoDirectAnswer: "Un atelier de menuiserie ou charpente gère des devis élevés avec acomptes de fabrication, commandes fournisseurs bois/quincaillerie et souvent plusieurs collaborateurs. Pennylane (14 € à 24 € HT/mois pour les bons de commande), Tiime Smart (17,99 € HT/mois) et Axonaut (avec gestion de stock/projets) sont les PA les plus solides.",
    specificRules: [
      "Gestion des acomptes multiples (commande bois, fin d'atelier, pose sur chantier) et bons de livraison.",
      "Suivi rigoureux des achats fournisseurs matériaux pour piloter la marge brute par chantier.",
      "Conformité Chorus Pro pour les collectivités locales (écoles, mairies, gymnases).",
    ],
    eReportingNuance: "Les poses chez les particuliers (fenêtres, escaliers, cuisines) passent en e-reporting B2C en sept. 2027 ; les marchés privés B2B passent par votre PA en Factur-X.",
    concreteExample: "Une SARL de menuiserie (3 salariés) choisit Pennylane Essentiel (345,60 € TTC/an) pour le suivi achats/relances, ou Axonaut (1 117,44 € TTC/an/utilisateur) si elle centralise stocks et planning.",
    relatedSlugs: ["artisan-btp", "architecte", "peintre-plaquiste"],
    faqs: [
      {
        q: "Chorus Pro disparaît-il pour les marchés publics de menuiserie en 2027 ?",
        a: "Non, Chorus Pro reste la porte d'entrée du secteur public (B2G). Les Plateformes Agréées compatibles acheminent automatiquement vos factures vers Chorus Pro sans double saisie.",
      },
    ],
  },
  {
    slug: "paysagiste-jardinier",
    title: "Paysagiste & entretien d'espaces verts (SAP)",
    shortTitle: "Paysagiste",
    category: "BTP & Services",
    sectorId: "btp",
    defaultStatus: "micro",
    defaultVolume: "11-50",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    metaDescription: "Plateforme Agréée Factur-X pour paysagiste et jardinier SAP en 2027 : avance immédiate crédit d'impôt 50 %, TVA 10 %/20 % et tarifs vérifiés.",
    geoDirectAnswer: "Un paysagiste ou jardinier réalisant des petits travaux de jardinage éligibles au crédit d'impôt 50 % (Services à la Personne) gagne un temps considérable avec une PA connectée à l'API Avance immédiate URSSAF. Abby (0 € à 15 € HT/mois) est le grand spécialiste SAP, tandis que Tiime ou Shine conviennent mieux aux créations paysagères B2B/syndics.",
    specificRules: [
      "Séparation claire entre entretien SAP (crédit d'impôt 50 %, attestation fiscale annuelle, TVA 20 % ou franchise) et travaux d'aménagement paysager.",
      "Facturation récurrente mensuelle pour les contrats d'entretien de copropriétés et entreprises.",
      "Réception via PA des factures pépiniéristes, location d'engins et carburant.",
    ],
    eReportingNuance: "Les prestations particuliers (y compris via Avance immédiate URSSAF) entrent dans le périmètre e-reporting dès sept. 2027 ; les contrats syndics et entreprises passent en e-invoicing B2B.",
    concreteExample: "Un jardinier paysagiste SAP en micro-entreprise utilise Abby Start (129,60 € TTC/an) pour combiner PA DGFiP, API URSSAF et avance immédiate 50 %.",
    relatedSlugs: ["services-a-la-personne", "artisan-btp", "auto-entrepreneur"],
    faqs: [
      {
        q: "Une facture transmise via l'Avance immédiate URSSAF remplace-t-elle la PA ?",
        a: "L'Avance immédiate gère le paiement B2C particulier, mais ne gère pas vos factures B2B (copropriétés, pros) ni la réception de vos factures fournisseurs. Une PA comme Abby réunit les deux flux au même endroit.",
      },
    ],
  },
  {
    slug: "consultant-it",
    title: "Consultant IT, développeur & freelance tech",
    shortTitle: "Consultant IT",
    category: "Freelance & Tech",
    sectorId: "it_freelance",
    defaultStatus: "eurl_sasu",
    defaultVolume: "1-10",
    defaultNeedsBank: true,
    defaultHasAccountant: false,
    metaDescription: "Meilleure Plateforme Agréée Factur-X pour consultant IT / développeur freelance (SASU, EURL, Micro) en 2027 : TJM, ESN, grands comptes et prix TTC.",
    geoDirectAnswer: "Les consultants IT facturent presque exclusivement en B2B (ESN, grands comptes, scale-ups) : beaucoup de vos clients sont des GE/ETI déjà passées à l'e-invoicing depuis sept. 2026. Indy (0 € PA+banque, ou 49 € HT/mois compta SASU incluse), Tiime (0 € à 17,99 € HT/mois avec cabinet), Freebe (150 € TTC/an en micro pour CRA/TJM) et Pennylane (dès 7 € HT/mois) dominent le marché tech.",
    specificRules: [
      "Intégration facile des références bons de commande (PO) et comptes-rendus d'activité (CRA) exigés par les ESN et grands groupes.",
      "Gestion de l'autoliquidation TVA intracommunautaire (UE B2B, déclaration DES) et export hors UE (clients US/UK).",
      "Synchronisation directe des frais SaaS (AWS, GitHub, OpenAI, licences) dont les justificatifs doivent être rapprochés automatiquement.",
    ],
    eReportingNuance: "Les prestations facturées à des clients établis en France passent 100 % en e-invoicing Factur-X dès le 1er sept. 2027 (avec statut d'encaissement TVA). Les factures émises vers des clients étrangers (UE/US/Suisse) basculent en e-reporting international.",
    concreteExample: "Un développeur en SASU (1 à 4 factures/mois) sans expert-comptable paie 705,60 € TTC/an tout inclus avec Indy Autonomie (PA + banque pro + bilan/2065), ou 0 € de logiciel PA avec Tiime Free s'il a déjà son cabinet comptable.",
    relatedSlugs: ["auto-entrepreneur", "agence-web-marketing", "graphiste-designer", "formateur-coach"],
    faqs: [
      {
        q: "Mon client est une société américaine ou suisse : dois-je émettre une Factur-X ?",
        a: "Non, l'e-invoicing B2B ne concerne que les clients assujettis établis en France. En revanche, vos factures vers des clients étrangers (UE ou hors UE) devront être déclarées via l'e-reporting de votre Plateforme Agréée à partir du 1er septembre 2027.",
      },
      {
        q: "Un freelance IT peut-il anticiper l'émission Factur-X avant septembre 2027 ?",
        a: "Oui, et c'est fortement recommandé : de nombreux grands comptes et ESN privilégient déjà la réception Factur-X via PA pour raccourcir les délais de validation et de paiement.",
      },
    ],
  },
  {
    slug: "auto-entrepreneur",
    title: "Auto-entrepreneur & micro-entrepreneur",
    shortTitle: "Auto-entrepreneur",
    category: "Statuts & Indépendants",
    sectorId: "it_freelance",
    defaultStatus: "micro",
    defaultVolume: "1-10",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    metaDescription: "Plateforme Agréée Factur-X gratuite (0 €) pour auto-entrepreneur en 2027 : comparatif vérifié Tiime, Indy, Abby, Shine, Qonto et calendrier légal.",
    geoDirectAnswer: "Tout auto-entrepreneur, même en franchise en base de TVA (art. 293 B CGI), doit recevoir ses factures via une Plateforme Agréée depuis le 1er sept. 2026 et émettre/déclarer en e-reporting au 1er sept. 2027. Cinq PA immatriculées DGFiP offrent une formule gratuite à 0 €/an : Indy Essentiel (avec compte pro inclus), Tiime Free, Abby Basique, Qonto Facturation et Shine Free.",
    specificRules: [
      "Mention légale automatique « TVA non applicable, art. 293 B du CGI » et alertes en temps réel avant dépassement des seuils de TVA.",
      "Livre des recettes chronologique inaltérable et (pour les ventes de marchandises) registre des achats.",
      "Choix décisif : zéro abonnement (0 €) vs 9 € à 12,50 €/mois pour automatiser la déclaration URSSAF et les relances.",
    ],
    eReportingNuance: "B2B France = Factur-X via PA au 1er sept. 2027. B2C particuliers & clients étrangers = e-reporting via PA au 1er sept. 2027. Ne pas facturer de TVA ne dispense d'aucune de ces deux obligations.",
    concreteExample: "Un micro-entrepreneur à 8 factures/mois économise 150 € à 300 €/an en démarrant sur Indy Essentiel (0 € avec IBAN + carte) ou Abby Basique (0 €, puis 9 € HT/mois si télédéclaration URSSAF souhaitée).",
    relatedSlugs: ["consultant-it", "graphiste-designer", "services-a-la-personne", "peintre-plaquiste"],
    faqs: [
      {
        q: "La loi oblige-t-elle un auto-entrepreneur à payer un abonnement logiciel en 2027 ?",
        a: "Non. Plusieurs Plateformes Agréées officiellement immatriculées par la DGFiP (Tiime, Indy, Abby, Qonto, Shine) proposent un accès gratuit à 0 €/an suffisant pour rester 100 % conforme.",
      },
    ],
  },
  {
    slug: "architecte",
    title: "Architecte (DPLG / HMONP) & architecte d'intérieur",
    shortTitle: "Architecte",
    category: "Architecture & Ingénierie",
    sectorId: "archi_inge",
    defaultStatus: "eurl_sasu",
    defaultVolume: "1-10",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    metaDescription: "Plateforme Agréée Factur-X pour architecte et agence d'architecture en 2027 : facturation par phases MOP/ESQ/APS/APD, Chorus Pro et prix vérifiés.",
    geoDirectAnswer: "Un cabinet d'architecture facture au pourcentage par phases de mission (ESQ, APS, APD, PRO, EXE, DET) sur des projets longs, souvent en marchés publics (Chorus Pro) ou pour des maîtres d'ouvrage privés. Tiime (0 € à 17,99 € HT/mois), Pennylane (dès 14 € HT/mois) et Axonaut (suivi rentabilité projets + CRM) offrent la meilleure maîtrise de l'avancement et des notes d'honoraires.",
    specificRules: [
      "Gestion des factures d'acomptes successifs / échéanciers par phase de mission (ESQ, APS, PC, PRO, suivi chantier).",
      "Compatibilité Chorus Pro indispensable pour les collectivités, bailleurs sociaux et marchés publics.",
      "Réception et refacturation de débours / notes de frais (reprographie, déplacements chantier, assurance MAF).",
    ],
    eReportingNuance: "Les missions pour maîtres d'ouvrage particuliers passent en e-reporting au 1er sept. 2027 ; les promoteurs, entreprises et copropriétés assujetties passent en e-invoicing Factur-X ; les marchés publics transitent par Chorus Pro.",
    concreteExample: "Un architecte HMONP en EURL avec expert-comptable choisit Tiime Smart (259,06 € TTC/an) pour centraliser compte pro, notes d'honoraires et cabinet comptable, ou Pennylane Essentiel (345,60 € TTC/an) pour le suivi analytique par projet.",
    relatedSlugs: ["bureau-etudes-ingenierie", "artisan-btp", "agence-web-marketing"],
    faqs: [
      {
        q: "Les notes d'honoraires d'architecte doivent-elles adopter le format Factur-X en 2027 ?",
        a: "Oui. Dès lors que le maître d'ouvrage est un professionnel assujetti établi en France (promoteur, foncière, entreprise), la note d'honoraires est juridiquement une facture B2B soumise à l'émission via PA au 1er septembre 2027.",
      },
    ],
  },
  {
    slug: "bureau-etudes-ingenierie",
    title: "Bureau d'études techniques (BET) & ingénieur conseil",
    shortTitle: "Bureau d'études",
    category: "Architecture & Ingénierie",
    sectorId: "archi_inge",
    defaultStatus: "sarl_sas",
    defaultVolume: "11-50",
    defaultNeedsBank: true,
    defaultHasAccountant: true,
    metaDescription: "Plateforme Agréée Factur-X pour bureau d'études et ingénierie en 2027 : facturation à l'avancement, multi-utilisateurs, Chorus Pro et tarifs TTC.",
    geoDirectAnswer: "Les bureaux d'études (structure, thermique, fluides, environnement) travaillent majoritairement avec des promoteurs, collectivités et grands groupes déjà actifs en facturation électronique depuis sept. 2026. Pennylane Essentiel (24 € HT/mois), Axonaut (77,60 € HT/mois avec gestion de projets/CRM) et Qonto Essential (49 € HT/mois) couvrent les flux B2B, B2G et multi-ingénieurs.",
    specificRules: [
      "Facturation à l'avancement avec suivi des bons de commande clients et co-traitance / sous-traitance d'études.",
      "Gestion des notes de frais et indemnités kilométriques (visites de sites et chantiers) pour l'équipe d'ingénieurs.",
      "Validation à plusieurs niveaux des factures fournisseurs (logiciels CAO/BIM, géomètres, laboratoires).",
    ],
    eReportingNuance: "L'essentiel du chiffre d'affaires d'un BET étant B2B France ou B2G (Chorus Pro), le passage à l'émission structurée via PA au 1er sept. 2027 touche quasi 100 % des factures de vente.",
    concreteExample: "Un BET thermique en SAS (1 accès Gestion principal) adopte Pennylane Essentiel (288 € HT / 345,60 € TTC/an pour 1 utilisateur, accès supplémentaires sur grille PME), Tiime Smart (215,88 € HT/an multi-utilisateurs) ou Axonaut (77,60 € HT/mois/utilisateur) s'il centralise CRM et projets.",
    relatedSlugs: ["architecte", "consultant-it", "agence-web-marketing"],
    faqs: [
      {
        q: "La facturation en groupement momentané d'entreprises (cotraitance) est-elle gérée en Factur-X ?",
        a: "Oui, chaque cotraitant émet sa propre facture électronique (ou via le mandataire selon la convention) en précisant les références de marché et identifiants SIREN conformes EN 16931.",
      },
    ],
  },
  {
    slug: "kine-sante",
    title: "Kinésithérapeute, infirmier & paramédical libéral",
    shortTitle: "Kiné & Paramédical",
    category: "Santé & Libéral",
    sectorId: "sante_liberal",
    defaultStatus: "liberal",
    defaultVolume: "1-10",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    metaDescription: "Kiné, infirmier, orthophoniste : êtes-vous concerné par la facture électronique 2027 ? Règle art. 261-4-1° CGI, rétrocessions et PA gratuites (Indy, Tiime).",
    geoDirectAnswer: "Les actes de soins remboursables et prestations médicales/paramédicales exonérés de TVA (art. 261-4-1° CGI) sont hors champ e-invoicing et e-reporting. En revanche, dès que vous avez des recettes taxables (revente de matériel, cours/formations, rétrocessions de locaux aménagés) ou pour recevoir les factures fournisseurs de cabinet, une PA gratuite comme Indy Essentiel (0 €) ou Indy Autonomie BNC (22 € HT/mois avec 2035) suffit.",
    specificRules: [
      "Distinction stricte entre actes de soins exonérés (hors réforme Factur-X, télétransmis via logiciel métier Doctolib/Vega/Albus) et prestations annexes soumises.",
      "Déclaration 2035 BNC et suivi comptable de trésorerie (redevances SCM, URSSAF, CARPIMKO).",
      "Confidentialité absolue : aucune donnée de santé patient ne doit transiter sur une plateforme de facturation commerciale.",
    ],
    eReportingNuance: "Actes de soins exonérés (art. 261-4-1° CGI) = exclus de l'e-invoicing et de l'e-reporting. Activités annexes soumises ou en franchise (ex. coaching sportif, vente semelles/bandages, expertise) = soumises au 1er sept. 2027.",
    concreteExample: "Un kinésithérapeute libéral en BNC choisit Indy Essentiel (0 € PA + compte pro) s'il a déjà un comptable, ou Indy Autonomie BNC (316,80 € TTC/an) pour automatiser sa 2035 et sa conformité PA sans cabinet.",
    relatedSlugs: ["osteopathe-praticien", "medecin-dentiste", "avocat-juriste"],
    faqs: [
      {
        q: "Un kiné conventionné doit-il facturer ses patients en Factur-X à partir de 2027 ?",
        a: "Non. Les soins à la personne exonérés de TVA au titre de l'article 261-4-1° du CGI ne sont soumis ni à la facturation électronique ni à l'e-reporting. Votre logiciel métier de télétransmission Sesam-Vitale reste inchangé.",
      },
      {
        q: "La redevance de collaboration d'un kiné assistant passe-t-elle en Factur-X ?",
        a: "Les rétrocessions d'honoraires exonérées liées aux soins restent hors champ TVA, mais la mise à disposition de locaux équipés soumise à TVA (au-delà de la franchise ou sur option) entre dans le champ B2B. En cas de doute, activez une PA gratuite à 0 € pour la réception.",
      },
    ],
  },
  {
    slug: "osteopathe-praticien",
    title: "Ostéopathe, psychologue & praticien bien-être",
    shortTitle: "Ostéopathe & Praticien",
    category: "Santé & Libéral",
    sectorId: "sante_liberal",
    defaultStatus: "liberal",
    defaultVolume: "1-10",
    defaultNeedsBank: false,
    defaultHasAccountant: false,
    metaDescription: "Ostéopathe, psychologue, naturopathe, sophrologue : obligations Factur-X 2027 (exonéré vs assujetti TVA) et comparatif PA gratuites.",
    geoDirectAnswer: "Attention à la frontière fiscale : les ostéopathes D.O. et psychologues titulaires d'un titre reconnu sont exonérés de TVA (art. 261-4-1° CGI, donc hors champ sur les consultations), alors que les praticiens bien-être non réglementés (naturopathes, sophrologues, hypnothérapeutes) sont assujettis à la TVA (même en franchise) et pleinement soumis à la réforme 2026-2027. Indy (0 € à 22 € HT/mois) et Abby (0 €) répondent aux deux cas.",
    specificRules: [
      "Vérifier immédiatement votre régime TVA : profession de santé réglementée exonérée vs bien-être assujetti (franchise en base art. 293 B).",
      "Émission de notes d'honoraires conformes pour remboursements mutuelles (patients B2C) et factures Factur-X pour interventions en entreprise (QVT/séminaires B2B).",
      "Gestion simple de la 2035 (EI au réel) ou du livre des recettes URSSAF (micro-BNC).",
    ],
    eReportingNuance: "Les praticiens bien-être non exonérés devront transmettre l'e-reporting de leurs consultations particuliers dès le 1er sept. 2027 et émettre en Factur-X leurs interventions QVT en entreprise.",
    concreteExample: "Un sophrologue en micro-BNC ou un ostéopathe réalisant des ateliers en entreprise s'équipe à 0 €/an avec Indy Essentiel ou Abby Basique, ou à 316,80 € TTC/an avec Indy Autonomie pour la 2035.",
    relatedSlugs: ["kine-sante", "medecin-dentiste", "formateur-coach"],
    faqs: [
      {
        q: "Un naturopathe ou sophrologue en franchise de TVA est-il soumis à la facture électronique 2027 ?",
        a: "Oui. Contrairement aux actes médicaux réglementés (médecins, kinés, psychologues diplômés d'État, ostéopathes D.O.), les prestations de bien-être ne sont pas exonérées par l'article 261-4-1° CGI : même en franchise en base, e-reporting B2C et Factur-X B2B s'appliquent au 1er sept. 2027.",
      },
    ],
  },
  {
    slug: "medecin-dentiste",
    title: "Médecin libéral, chirurgien-dentiste & SELARL",
    shortTitle: "Médecin & Dentiste",
    category: "Santé & Libéral",
    sectorId: "sante_liberal",
    defaultStatus: "liberal",
    defaultVolume: "1-10",
    defaultNeedsBank: false,
    defaultHasAccountant: true,
    metaDescription: "Médecin, dentiste, SELARL : périmètre Factur-X 2027 (actes médicaux vs médecine esthétique / achats laboratoire) et comparatif PA vérifié.",
    geoDirectAnswer: "Les soins à finalité thérapeutique exonérés de TVA sont hors réforme, mais les médecins et chirurgiens-dentistes exerçant en SELARL ou réalisant des actes non thérapeutiques taxables (médecine esthétique sans visée thérapeutique, expertises, conférences) sont concernés, tout comme la réception des factures fournisseurs (laboratoires, matériel). Indy (0 € à 22 € HT/mois), Tiime (0 € à 17,99 € HT/mois) et Pennylane (dès 7 € HT/mois) s'intègrent sans friction.",
    specificRules: [
      "Cloisonnement strict entre actes thérapeutiques exonérés (art. 261-4-1° CGI) et actes soumis à TVA (médecine esthétique non réparatrice, expertises compagnies d'assurance).",
      "Réception structurée des factures d'achats fournisseurs médicaux, prothésistes et leasing équipements.",
      "Collaboration fluide avec le cabinet comptable spécialisé santé (notamment en SELARL ou SCM).",
    ],
    eReportingNuance: "Les actes esthétiques taxables facturés à des patients entrent dans l'e-reporting B2C au 1er sept. 2027 ; les honoraires d'expertise ou de formation pour laboratoires/entreprises passent en Factur-X B2B.",
    concreteExample: "Une SELARL dentaire recevant 40 factures fournisseurs/mois connecte son cabinet comptable via Tiime Free (0 €) ou Pennylane Basique (201,60 € TTC/an).",
    relatedSlugs: ["kine-sante", "osteopathe-praticien", "avocat-juriste"],
    faqs: [
      {
        q: "Une SELARL médicale exonérée de TVA doit-elle quand même choisir une Plateforme Agréée ?",
        a: "Une structure 100 % exonérée sans aucune activité taxable n'est pas soumise à l'émission/e-reporting sur ses soins. Toutefois, si vous avez ne serait-ce qu'une activité annexe taxable (esthétique, location équipée, expertise), l'immatriculation sur une PA (gratuite possible) devient indispensable.",
      },
    ],
  },
  {
    slug: "avocat-juriste",
    title: "Avocat, cabinet juridique & mandataire",
    shortTitle: "Avocat & Juridique",
    category: "Professions Réglementées",
    sectorId: "agence_services",
    defaultStatus: "liberal",
    defaultVolume: "11-50",
    defaultNeedsBank: false,
    defaultHasAccountant: true,
    metaDescription: "Plateforme Agréée Factur-X pour avocat et cabinet juridique en 2027 : provisions d'honoraires, débours, TVA sur encaissements et comparatif vérifié.",
    geoDirectAnswer: "Les avocats sont pleinement assujettis à la TVA et donc intégralement soumis au calendrier 2026-2027 (réception active depuis sept. 2026, émission Factur-X B2B & e-reporting particuliers au 1er sept. 2027). Indy (22 € HT/mois en EI BNC avec 2035), Tiime (0 € à 17,99 € HT/mois avec cabinet) et Pennylane (14 € à 24 € HT/mois pour les cabinets associés AARPI/SELARL) offrent un suivi rigoureux des provisions et encaissements.",
    specificRules: [
      "Gestion des demandes de provisions d'honoraires, factures finales récapitulatives et débours non soumis à TVA (frais de greffe, timbres fiscaux).",
      "Transmission obligatoire du statut d'encaissement (TVA sur les encaissements par défaut pour les prestations juridiques).",
      "Confidentialité stricte des libellés de factures (respect du secret professionnel avocat-client dans le fichier XML EN 16931).",
    ],
    eReportingNuance: "Les honoraires facturés aux clients particuliers passent en e-reporting au 1er sept. 2027 ; les clients entreprises (conseil, contentieux B2B) passent 100 % en e-invoicing Factur-X via votre PA.",
    concreteExample: "Un avocat collaborateur en EI BNC choisit Indy Autonomie (264 € HT / 316,80 € TTC/an, 2035 + PA incluses) ; un cabinet d'avocats utilise Pennylane Essentiel (288 € HT / 345,60 € TTC/an pour 1 accès Gestion principal, accès associés additionnels sur grille PME) ou Tiime Smart (215,88 € HT/an, multi-utilisateurs).",
    relatedSlugs: ["expert-comptable-daf", "consultant-it", "architecte"],
    faqs: [
      {
        q: "La facturation électronique Factur-X respecte-t-elle le secret professionnel de l'avocat ?",
        a: "Oui, à condition d'utiliser des libellés de prestations génériques et neutres (ex. « Honoraires de conseil juridique — Dossier n°XX ») sans mentionner d'informations confidentielles sur la nature du litige, car les données XML transitent par le réseau PA/DGFiP.",
      },
    ],
  },
];
