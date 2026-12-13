export interface ComparatifDuel {
  slug: string;
  platformA: string;
  platformB: string;
  title: string;
  metaDescription: string;
  directVerdict: string;
  chooseAIf: string[];
  chooseBIf: string[];
  keyDifferences: {
    criterion: string;
    valueA: string;
    valueB: string;
  }[];
  faqs: { q: string; a: string }[];
}

export const COMPARATIFS: ComparatifDuel[] = [
  {
    slug: "tiime-vs-indy",
    platformA: "tiime",
    platformB: "indy",
    title: "Tiime vs Indy (2027) : quelle Plateforme Agréée choisir ?",
    metaDescription: "Duel vérifié Tiime vs Indy en décembre 2026 : prix réels TTC, PA immatriculées DGFiP, compte pro gratuit 0 € et expert-comptable vs autonomie fiscale.",
    directVerdict: "Les deux sont des Plateformes Agréées DGFiP gratuites dès 0 €/an, mais leurs philosophies s'opposent : choisissez Indy si vous êtes indépendant/libéral/LMNP SANS expert-comptable (compte pro gratuit inclus dès 0 € + 2035/bilan dès 22 € HT/mois) ; choisissez Tiime si vous travaillez AVEC un expert-comptable (3 000+ cabinets partenaires) ou si vous dirigez une société multi-utilisateurs.",
    chooseAIf: [
      "Vous avez déjà un expert-comptable (ou souhaitez un cabinet parmi 3 000 partenaires) et voulez éliminer les ressaisies.",
      "Vous avez besoin d'accès multi-utilisateurs, de notes de frais/IK équipe ou d'un essai 60 jours.",
      "Vous êtes une association loi 1901 (Indy ne les accepte pas).",
    ],
    chooseBIf: [
      "Vous voulez un compte bancaire pro (IBAN FR + Mastercard) ET la PA Factur-X à 0 €/mois en formule Essentiel.",
      "Vous êtes profession libérale (2035), consultant IT autonome ou investisseur LMNP/SCI et voulez économiser 1 000 €+/an d'honoraires comptables.",
      "Vous n'avez jamais besoin de déposer d'espèces ni de chèques.",
    ],
    keyDifferences: [
      { criterion: "Statut DGFiP", valueA: "PA immatriculée (18/12/2025)", valueB: "PA immatriculée (09/01/2026)" },
      { criterion: "Offre 0 € TTC/an", valueA: "PA + factures illimitées (sans compte pro)", valueB: "PA + factures + compte pro IBAN/CB inclus" },
      { criterion: "Liasse fiscale autonome", valueA: "Non (collaboration cabinet comptable)", valueB: "Oui (2035 dès 22 € HT, bilan IS dès 49 € HT)" },
      { criterion: "Associations loi 1901", valueA: "Oui", valueB: "Non" },
    ],
    faqs: [
      { q: "Tiime et Indy sont-ils tous les deux officiellement immatriculés Plateforme Agréée ?", a: "Oui. Au 13 décembre 2026, Tiime (TIIME PDP, immatriculée le 18/12/2025) et Indy (INDY, immatriculée le 09/01/2026) figurent tous deux sur la liste officielle DGFiP des opérateurs ayant validé les tests d'interopérabilité." },
    ],
  },
  {
    slug: "qonto-vs-shine",
    platformA: "qonto",
    platformB: "shine",
    title: "Qonto vs Shine (2027) : comparatif Compte Pro + Plateforme Agréée",
    metaDescription: "Qonto vs Shine vérifié en décembre 2026 : tarifs TTC Solo & Équipe, PA DGFiP, dépôt d'espèces, virements inclus et accès expert-comptable.",
    directVerdict: "Deux comptes pro français désormais tous deux Plateformes Agréées DGFiP (Qonto 18/12/2025, Shine Solutions ApS 21/05/2026). Choisissez Qonto pour les sociétés en croissance (SARL/SAS, cartes d'équipe, associations, compte rémunéré) ou la PA seule gratuite sans compte pro ; choisissez Shine pour un indépendant/commerçant cherchant une offre bancaire gratuite à 0 €, le dépôt d'espèces ou le calcul des cotisations micro.",
    chooseAIf: [
      "Vous dirigez une société multi-utilisateurs (SARL/SAS), une agence ou une association loi 1901.",
      "Vous voulez utiliser la Plateforme Agréée gratuitement sans ouvrir de compte bancaire (Qonto Facturation 0 €).",
      "Vous privilégiez la puissance bancaire (virements, sous-comptes, compte rémunéré dès Smart 19 € HT/mois).",
    ],
    chooseBIf: [
      "Vous êtes micro-entrepreneur, artisan ou commerçant et voulez un compte pro à 0 € (Shine Free) ou 9 € HT/mois avec calcul cotisations URSSAF.",
      "Vous encaissez parfois des espèces (dépôt possible via réseau partenaire Shine).",
      "Vous cherchez un forfait Plus multi-cartes plus économique (20 € HT/mois vs 39–49 € HT/mois chez Qonto).",
    ],
    keyDifferences: [
      { criterion: "Statut DGFiP", valueA: "PA immatriculée QONTO (18/12/2025)", valueB: "PA immatriculée Shine Solutions ApS (21/05/2026)" },
      { criterion: "Compte pro à 0 €", valueA: "Non (dès 9 € HT/mois, PA seule à 0 €)", valueB: "Oui (Free 0 € : 1 carte virtuelle, 3 virements/mois)" },
      { criterion: "Dépôt d'espèces", valueA: "Non", valueB: "Oui (via points partenaires)" },
      { criterion: "Associations loi 1901", valueA: "Oui", valueB: "Non (offres standards)" },
    ],
    faqs: [
      { q: "Pourquoi Shine apparaît-il sous le nom Shine Solutions ApS sur impots.gouv.fr ?", a: "Suite au rapprochement de Shine avec le groupe européen Ageras, l'entité immatriculée sur la liste officielle DGFiP le 21 mai 2026 est enregistrée sous le nom commercial Shine Solutions ApS (site shine.fr)." },
    ],
  },
  {
    slug: "pennylane-vs-tiime",
    platformA: "pennylane",
    platformB: "tiime",
    title: "Pennylane vs Tiime (2027) : duel des PA préférées des experts-comptables",
    metaDescription: "Pennylane vs Tiime en 2027 : tarifs officiels TTC (0 € vs 7 € HT/mois), API e-commerce, bons de commande, comptabilité interne et cabinets partenaires.",
    directVerdict: "Pennylane (immatriculée le 11/12/2025) et Tiime (18/12/2025) dominent la collaboration dirigeant ↔ expert-comptable en France. Choisissez Tiime si vous voulez démarrer gratuitement à 0 €/an (offre Free PA) ou un budget maîtrisé tout-en-un ; choisissez Pennylane si vous avez un volume soutenu d'achats fournisseurs, un site e-commerce (API Shopify/Stripe) ou besoin de bons de commande/livraison et d'analytique avancée.",
    chooseAIf: [
      "Votre expert-comptable travaille déjà sur Pennylane.",
      "Vous gérez des flux e-commerce (API), des bons de commande/livraison ou des circuits d'approbation achats PME.",
      "Vous souhaitez un module comptable interne complet (EDI TVA/liasse dès 79 € HT/mois).",
    ],
    chooseBIf: [
      "Vous voulez une Plateforme Agréée gratuite à 0 €/an (Tiime Free) sans engagement ni carte bancaire.",
      "Vous privilégiez la simplicité mobile terrain et un essai gratuit long (60 jours sur les offres payantes).",
      "Vous voulez éviter l'obligation d'ouvrir un compte pro pour accéder aux fonctionnalités de facturation de base.",
    ],
    keyDifferences: [
      { criterion: "Date immatriculation PA", valueA: "11/12/2025 (PENNYLANE)", valueB: "18/12/2025 (TIIME PDP)" },
      { criterion: "Offre gratuite 0 €", valueA: "Non (Starter dès 7 € HT/mois avec compte pro)", valueB: "Oui (Tiime Free à 0 € TTC/an)" },
      { criterion: "Plafond factures Starter/Free", valueA: "1 200 factures/an incluses", valueB: "Factures et devis illimités" },
      { criterion: "Profondeur PME / API", valueA: "Très élevée (analytique, EDI, API)", valueB: "Bonne (Make, Stripe, GoCardless en Business)" },
    ],
    faqs: [
      { q: "Lequel coûte le moins cher sur 12 mois avec compte pro inclus ?", a: "En entrée de gamme 1 utilisateur, Pennylane Starter revient à 100,80 € TTC/an (7 € HT/mois, compte pro requis) contre 143,86 € TTC/an pour Tiime Initial (9,99 € HT/mois). Sans compte pro, Tiime Free est à 0 € TTC/an." },
    ],
  },
  {
    slug: "indy-vs-abby",
    platformA: "indy",
    platformB: "abby",
    title: "Indy vs Abby (2027) : quelle PA gratuite pour auto-entrepreneur & indépendant ?",
    metaDescription: "Indy vs Abby vérifié décembre 2026 : compte pro gratuit 0 €, déclaration URSSAF, avance immédiate SAP, 2035 BNC et prix réels TTC.",
    directVerdict: "Deux Plateformes Agréées DGFiP de janvier 2026 offrant chacune un socle gratuit à 0 €. Choisissez Indy si vous voulez un compte pro gratuit (IBAN + CB dès 0 €) ou envisagez de passer un jour en EI au réel / SASU / LMNP avec comptabilité automatisée ; choisissez Abby si vous êtes micro-entrepreneur cherchant la déclaration URSSAF directe, le suivi de projets/temps ou l'Avance immédiate Services à la Personne (SAP).",
    chooseAIf: [
      "Vous voulez PA + compte pro bancaire gratuit à 0 €/mois (chez Abby, le compte pro arrive à 15 € HT/mois).",
      "Vous êtes profession libérale (2035), LMNP/SCI ou prévoyez d'évoluer en SASU/EURL sans expert-comptable.",
      "Vous voulez un outil ultra-épuré centré sur la comptabilité et la fiscalité.",
    ],
    chooseBIf: [
      "Vous êtes prestataire Services à la Personne (SAP) et avez besoin de l'API Avance immédiate 50 % URSSAF.",
      "Vous êtes micro-entrepreneur voulant télédéclarer votre URSSAF dès 9 € HT/mois et suivre vos seuils de TVA.",
      "Vous voulez gérer temps, projets et devis chantier dans le même outil.",
    ],
    keyDifferences: [
      { criterion: "Date immatriculation PA", valueA: "09/01/2026 (INDY)", valueB: "29/01/2026 (ABBY)" },
      { criterion: "Compte pro inclus", valueA: "Dès 0 €/mois (Essentiel)", valueB: "Dès 15 € HT/mois (Plus)" },
      { criterion: "Avance immédiate SAP 50 %", valueA: "Non", valueB: "Oui (API URSSAF native)" },
      { criterion: "Liasses 2035 / 2065 / LMNP", valueA: "Oui (Autonomie 22–49 € HT/mois)", valueB: "Non (axé micro / gestion)" },
    ],
    faqs: [
      { q: "Peut-on utiliser Abby gratuitement en 2027 sans payer d'abonnement ?", a: "Oui, l'offre Abby Basique à 0 €/mois inclut la facturation électronique en tant que Plateforme Agréée, les devis/factures illimités et le livre des recettes." },
    ],
  },
  {
    slug: "qonto-vs-tiime",
    platformA: "qonto",
    platformB: "tiime",
    title: "Qonto vs Tiime (2027) : banque pro ou plateforme comptable PA ?",
    metaDescription: "Comparatif Qonto vs Tiime 2027 : tarifs vérifiés HT/TTC, accès expert-comptable, PA gratuite 0 € et fonctionnalités bancaires.",
    directVerdict: "Immatriculées toutes deux le même jour par la DGFiP (18/12/2025), Qonto et Tiime proposent chacune une PA gratuite à 0 €. Qonto l'emporte sur l'expérience bancaire pure (cartes multiples, sous-comptes, compte rémunéré, chèques) ; Tiime l'emporte sur la collaboration comptable dès 0 € et le coût global en TPE avec expert-comptable.",
    chooseAIf: [
      "Votre priorité absolue est un compte pro robuste avec plusieurs cartes, contrôle des dépenses d'équipe et compte rémunéré.",
      "Vous êtes e-commerçant, agence multi-salariés ou association ayant besoin d'encaisser des chèques.",
    ],
    chooseBIf: [
      "Vous voulez partager vos factures et justificatifs avec votre expert-comptable dès 0 € (chez Qonto, l'accès comptable démarre à 19 € HT/mois Smart).",
      "Vous cherchez le forfait tout-en-un le plus économique avec notes de frais/IK et archivage probant (Smart 17,99 € HT/mois).",
    ],
    keyDifferences: [
      { criterion: "PA gratuite sans compte pro", valueA: "Oui (Qonto Facturation 0 €)", valueB: "Oui (Tiime Free 0 €)" },
      { criterion: "Accès expert-comptable", valueA: "À partir de Smart (19 € HT/mois)", valueB: "Inclus dès Free (0 €)" },
      { criterion: "Forfait TPE/Équipe", valueA: "Essential dès 49 € HT/mois", valueB: "Smart 17,99 € / Business 24,99 € HT/mois" },
    ],
    faqs: [
      { q: "Peut-on connecter un compte pro Qonto dans Tiime ?", a: "Oui, à partir de l'offre Tiime Smart (17,99 € HT/mois) qui autorise la synchronisation bancaire illimitée avec des banques externes dont Qonto." },
    ],
  },
  {
    slug: "pennylane-vs-qonto",
    platformA: "pennylane",
    platformB: "qonto",
    title: "Pennylane vs Qonto (2027) : comparatif complet pour EURL, SASU & PME",
    metaDescription: "Pennylane vs Qonto vérifié en décembre 2026 : tarifs TTC, gestion financière, compte pro, Factur-X et collaboration expert-comptable.",
    directVerdict: "Beaucoup de PME utilisent Qonto comme banque principale connecté à Pennylane — mais depuis que chacun intègre compte pro ET Plateforme Agréée, vous pouvez unifier. Choisissez Pennylane (dès 7 € HT/mois Starter, 14–24 € HT/mois TPE) si la comptabilité/facturation/analytique prime ; choisissez Qonto (dès 9 € HT/mois Basic, 49 € HT/mois Essential) si les moyens de paiement, virements internationaux et cartes d'équipe priment.",
    chooseAIf: [
      "Vous travaillez avec un cabinet comptable utilisateur de Pennylane ou internalisez vos clôtures (module comptable 79 € HT/mois).",
      "Vous avez besoin de bons de livraison/commande, d'analytique par projet ou de connecteurs e-commerce natifs.",
    ],
    chooseBIf: [
      "Vous voulez d'abord une néobanque pro de premier plan (IBAN multiples, virements SWIFT, compte rémunéré).",
      "Vous voulez tester la PA à 0 € (Qonto Facturation) avant tout engagement payant.",
    ],
    keyDifferences: [
      { criterion: "Entrée de gamme compte pro + PA", valueA: "Starter 7 € HT/mois (100,80 € TTC/an)", valueB: "Basic 9 € HT/mois (129,60 € TTC/an)" },
      { criterion: "Accès expert-comptable", valueA: "Inclus dès Starter (7 € HT/mois)", valueB: "À partir de Smart (19 € HT/mois)" },
      { criterion: "Profondeur comptable / EDI", valueA: "Complète (jusqu'à la liasse fiscale)", valueB: "Pré-comptabilité & exports" },
    ],
    faqs: [
      { q: "Faut-il payer Qonto ET Pennylane en 2027 ?", a: "Ce n'est plus obligatoire pour une TPE : les deux disposent désormais d'un compte pro et d'une PA DGFiP. Garder les deux n'a de sens que pour les PME ayant des besoins bancaires avancés (devises, multiples sous-comptes) couplés à la comptabilité Pennylane." },
    ],
  },
  {
    slug: "tiime-vs-shine",
    platformA: "tiime",
    platformB: "shine",
    title: "Tiime vs Shine (2027) : comparatif PA & compte pro pour indépendants et artisans",
    metaDescription: "Tiime vs Shine en décembre 2026 : tarifs réels TTC, dépôt d'espèces/chèques, collaboration expert-comptable et statut PA DGFiP.",
    directVerdict: "Tiime (PA 18/12/2025) et Shine (PA 21/05/2026) ciblent les indépendants, artisans et TPE. Tiime l'emporte nettement sur la facturation illimitée à 0 € et la connexion expert-comptable ; Shine prend l'avantage si vous voulez un compte pro à 0 € (Shine Free), déposer des espèces/chèques ou bénéficier de rappels URSSAF micro.",
    chooseAIf: [
      "Vous avez un expert-comptable ou facturez plus de 5 clients/mois en formule gratuite.",
      "Vous cherchez l'archivage probant, les indemnités kilométriques et un écosystème comptable profond.",
    ],
    chooseBIf: [
      "Vous voulez un compte bancaire pro gratuit à 0 € (avec 3 virements/mois) dès le lancement.",
      "Vous êtes artisan ou commerçant encaissant des espèces ou des chèques.",
    ],
    keyDifferences: [
      { criterion: "Formule 0 €", valueA: "Facturation PA illimitée (sans banque)", valueB: "Compte pro + PA (3 virements/mois, clients limités)" },
      { criterion: "1er plan payant annuel", valueA: "Initial 9,99 € HT/mois (143,86 € TTC/an)", valueB: "Start 9 € HT/mois (129,60 € TTC/an)" },
      { criterion: "Dépôt espèces / chèques", valueA: "Non", valueB: "Oui (selon forfait / réseau partenaire)" },
    ],
    faqs: [
      { q: "Shine est-il gratuit pour la réception des factures électroniques ?", a: "Oui, Shine inclut la réception des factures électroniques gratuitement sur toutes ses offres, y compris Shine Free à 0 €." },
    ],
  },
  {
    slug: "abby-vs-freebe",
    platformA: "abby",
    platformB: "freebe",
    title: "Abby vs Freebe (2027) : duel des logiciels pour micro-entrepreneurs & freelances",
    metaDescription: "Abby vs Freebe vérifié décembre 2026 : PA immatriculée vs Solution Compatible Super PDP, prix TTC, URSSAF, suivi du temps et compte pro.",
    directVerdict: "Duel classique des freelances en micro-entreprise : Abby est une Plateforme Agréée DGFiP directe avec une offre gratuite permanente à 0 € et un compte pro optionnel (15 € HT/mois) ; Freebe est une Solution Compatible raccordée à Super PDP à tarif unique tout inclus (150 € TTC/an en micro) plébiscitée pour son suivi TJM, CRA et ses 450+ banques synchronisées.",
    chooseAIf: [
      "Vous voulez une PA directe immatriculée DGFiP dès 0 €/an.",
      "Vous faites des Services à la Personne (API Avance immédiate 50 % URSSAF) ou voulez un compte pro intégré.",
    ],
    chooseBIf: [
      "Vous êtes freelance tech/créatif facturant au TJM et voulez un suivi du temps/rentabilité + synchro de votre banque actuelle tout inclus (150 € TTC/an).",
      "Vous êtes Artiste-Auteur (statut nativement géré par Freebe).",
    ],
    keyDifferences: [
      { criterion: "Statut réglementaire 2027", valueA: "PA directe DGFiP (29/01/2026)", valueB: "Solution Compatible via Super PDP (22/12/2025)" },
      { criterion: "Coût micro-entreprise/an", valueA: "0 € (Basique) ou 129,60 € TTC (Start)", valueB: "150 € TTC/an tout inclus (12,50 €/mois)" },
      { criterion: "Compte pro intégré", valueA: "Oui dès Plus (15 € HT/mois)", valueB: "Non (synchro 450+ banques)" },
    ],
    faqs: [
      { q: "Freebe est-il conforme à la réforme 2027 même sans être directement PA ?", a: "Oui. La loi autorise parfaitement l'usage d'une Solution Compatible (SC) connectée à une Plateforme Agréée immatriculée — en l'occurrence Super PDP (immatriculée DGFiP le 22/12/2025)." },
    ],
  },
  {
    slug: "pennylane-vs-axonaut",
    platformA: "pennylane",
    platformB: "axonaut",
    title: "Pennylane vs Axonaut (2027) : plateforme financière ou ERP/CRM tout-en-un ?",
    metaDescription: "Pennylane vs Axonaut vérifié décembre 2026 : prix réels TTC, CRM commercial, gestion de stocks/projets, comptabilité et PA DGFiP.",
    directVerdict: "Les deux sont des Plateformes Agréées DGFiP (Pennylane 11/12/2025, Axonaut 08/01/2026) dédiées aux TPE/PME, mais ne remplacent pas les mêmes outils : Pennylane (dès 14–24 € HT/mois) remplace votre facturation + pré-compta + compte pro en symbiose avec votre expert-comptable ; Axonaut (77,60 € HT/mois/utilisateur en annuel) remplace en plus votre CRM, votre gestion de projets, vos stocks et vos congés RH.",
    chooseAIf: [
      "Vous avez déjà un CRM (HubSpot, Pipedrive) ou n'en avez pas besoin, et voulez une puissance financière/comptable maximale à coût maîtrisé.",
      "Vous avez un fort volume de factures fournisseurs ou un site e-commerce.",
    ],
    chooseBIf: [
      "Vous êtes une TPE commerciale, BTP ou agence qui veut un seul outil français pour CRM + devis + projets + stocks + PA sans multiplier les abonnements.",
      "Vous valorisez un tarif figé tout compris avec support écrit en français 24/7.",
    ],
    keyDifferences: [
      { criterion: "Coût annuel TTC (1 user)", valueA: "201,60 € (Basique) à 345,60 € (Essentiel)", valueB: "1 117,44 € TTC/an (engagement 1 an)" },
      { criterion: "CRM & Pipeline commercial", valueA: "Basique (fichiers clients)", valueB: "Complet (opportunités, emails, campagnes)" },
      { criterion: "Comptabilité / Cabinets", valueA: "Leader français des cabinets", valueB: "Portail comptable & rapprochement" },
    ],
    faqs: [
      { q: "Axonaut coûte-t-il vraiment 58,20 € HT/mois ?", a: "Uniquement sur un engagement de 3 ans (-40 %). Sur 1 an le tarif est de 77,60 € HT/mois/utilisateur (1 117,44 € TTC/an) et de 97 € HT/mois sans engagement." },
    ],
  },
  {
    slug: "indy-vs-freebe",
    platformA: "indy",
    platformB: "freebe",
    title: "Indy vs Freebe (2027) : comparatif pour freelances IT & micro-entrepreneurs",
    metaDescription: "Indy vs Freebe en 2027 : tarifs vérifiés par statut (Micro, EI, SASU), PA DGFiP vs Super PDP, compte pro et suivi TJM.",
    directVerdict: "Pour un freelance solo, Indy l'emporte sur le budget (0 € avec compte pro et PA directe DGFiP) et sur l'évolution en société/EI (2035/bilan automatisés) ; Freebe l'emporte sur l'ergonomie quotidienne du freelance (chronomètre/TJM, CRA, prévisionnel cotisations, 450+ banques connectées sans changer de compte).",
    chooseAIf: [
      "Vous voulez 0 € de frais logiciels + bancaires en micro-entreprise, ou automatiser votre 2035/bilan sans expert-comptable en EI/SASU.",
      "Vous préférez une Plateforme Agréée immatriculée en direct par la DGFiP.",
    ],
    chooseBIf: [
      "Vous facturez au temps passé / TJM et voulez suivre vos journées, projets et seuils URSSAF dans une interface 100 % pensée freelance.",
      "Vous souhaitez conserver votre banque historique et la synchroniser automatiquement.",
    ],
    keyDifferences: [
      { criterion: "Prix annuel Micro", valueA: "0 € TTC/an (Essentiel) / 129,60 € (Plus)", valueB: "150 € TTC/an tout inclus" },
      { criterion: "Prix annuel SASU/EURL", valueA: "0 € (PA+banque) / 705,60 € (compta IS incluse)", valueB: "540 € TTC/an (facturation seule, sans bilan)" },
      { criterion: "Suivi temps / TJM", valueA: "Non", valueB: "Oui (natif)" },
    ],
    faqs: [
      { q: "En SASU/EURL, vaut-il mieux Indy ou Freebe ?", a: "En société, Freebe coûte 450 € HT/an (540 € TTC) pour la gestion/facturation seule sans comptabilité fiscale, tandis qu'Indy propose la facturation PA + compte pro à 0 € et la comptabilité/bilan complet à 588 € HT/an." },
    ],
  },
  {
    slug: "tiime-vs-henrri",
    platformA: "tiime",
    platformB: "henrri",
    title: "Tiime vs Henrri (2027) : duel des deux solutions de facturation 100 % gratuites",
    metaDescription: "Tiime Free vs Henrri Pro (0 €) en 2027 : PA immatriculée vs Solution Compatible, mention sur factures, TPE mobile et expert-comptable.",
    directVerdict: "Les deux permettent d'émettre et recevoir un nombre illimité de factures électroniques à 0 €/an. Tiime Free a l'avantage décisif d'être une Plateforme Agréée DGFiP en direct sans logo publicitaire sur vos factures ; Henrri Pro (Solution Compatible raccordée à des PA partenaires) séduit les artisans terrain avec les relances impayés et le TPE mobile inclus dès 0 €, puis 5 utilisateurs à seulement 5 € HT/mois (Expert).",
    chooseAIf: [
      "Vous voulez une Plateforme Agréée immatriculée directement par la DGFiP sans mention publicitaire sur vos factures gratuites.",
      "Vous travaillez avec un expert-comptable partenaire Tiime ou envisagez d'activer un compte pro intégré.",
    ],
    chooseBIf: [
      "Vous êtes artisan ou commerçant souhaitant encaisser sur chantier par smartphone (TPE mobile 1,2 % + 0,15 €) et relancer les impayés gratuitement.",
      "Vous avez besoin jusqu'à 5 utilisateurs à tout petit prix (72 € TTC/an en formule Expert).",
    ],
    keyDifferences: [
      { criterion: "Statut réglementaire", valueA: "PA directe DGFiP (18/12/2025)", valueB: "Solution Compatible via PA partenaires" },
      { criterion: "Marque éditeur sur PDF gratuit", valueA: "Factures propres", valueB: "Mention Henrri sur Pro 0 € (retirée à 5 € HT/mois)" },
      { criterion: "Multi-utilisateurs économique", valueA: "Smart 17,99 € HT/mois", valueB: "Expert 5 € HT/mois (jusqu'à 5 comptes)" },
    ],
    faqs: [
      { q: "Henrri est-il vraiment gratuit pour la facturation électronique 2027 ?", a: "Oui, la formule Henrri Pro (0 €) inclut l'émission et la réception illimitées de factures électroniques via ses Plateformes Agréées partenaires, avec une mention Henrri sur les documents." },
    ],
  },
  {
    slug: "shine-vs-abby",
    platformA: "shine",
    platformB: "abby",
    title: "Shine vs Abby (2027) : compte pro ou outil de gestion pour micro-entrepreneur ?",
    metaDescription: "Shine vs Abby vérifié décembre 2026 : prix TTC, compte pro 0 € vs 15 € HT, déclaration URSSAF, Avance immédiate SAP et statut PA DGFiP.",
    directVerdict: "Toutes deux immatriculées Plateformes Agréées DGFiP en 2026, Shine et Abby répondent à deux priorités opposées chez les indépendants : Shine est d'abord un compte bancaire pro (dès 0 € avec dépôt d'espèces possible) qui inclut la facturation ; Abby est d'abord un logiciel de facturation + gestion URSSAF/SAP ultra-complet (dès 0 €, compte pro dès 15 € HT/mois).",
    chooseAIf: [
      "Vous cherchez avant tout un compte pro fiable (IBAN FR, carte, dépôt espèces/chèques, assurances) dès 0 € à 9 € HT/mois.",
      "Vous êtes artisan, commerçant ou société (EURL/SASU/SARL) avec peu de besoins de facturation complexe.",
    ],
    chooseBIf: [
      "Vous voulez garder votre banque actuelle et profiter d'une PA gratuite illimitée sans plafond clients.",
      "Vous voulez télédéclarer directement votre URSSAF ou proposer l'Avance immédiate 50 % SAP.",
    ],
    keyDifferences: [
      { criterion: "Compte pro à 0 €", valueA: "Oui (Shine Free, 3 virements/mois)", valueB: "Non (compte pro dès 15 € HT/mois Plus)" },
      { criterion: "Limites facturation gratuite", valueA: "Quotas restreints sur l'offre Free", valueB: "Devis et factures illimités sur Basique 0 €" },
      { criterion: "Avance immédiate SAP", valueA: "Non", valueB: "Oui (natif)" },
    ],
    faqs: [
      { q: "Peut-on utiliser Abby Basique (0 €) avec un compte pro Shine ?", a: "Oui ! C'est même une combinaison fréquente chez les micro-entrepreneurs : Shine pour la banque (et le dépôt d'espèces/chèques) et Abby pour la facturation, les seuils TVA et l'URSSAF." },
    ],
  },
];
