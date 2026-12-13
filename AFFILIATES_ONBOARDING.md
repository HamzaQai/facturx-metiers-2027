# Pack d'Onboarding Affiliation & Monétisation (Vérifié le 13/12/2026)

Ce fichier recense les **URLs exactes vérifiées en Phase 0** pour activer la monétisation automatique du comparateur sans toucher au code source : une fois chaque partenariat validé, remplacez uniquement le champ `"tracking_url": null` dans [`config/affiliates.json`](./config/affiliates.json) puis relancez `npm run build`.

## 1. Programmes à activer en priorité (1 compte Affilae débloque 6 marques d'un coup)

| Priorité | Plateforme | Statut DGFiP | Réseau | URL d'inscription vérifiée | Commission constatée | Règle critique |
|---|---|---|---|---|---|---|
| **P1** | **Tiime** | PA DGFiP (18/12/2025) | Affilae | [tiime.fr/affiliation](https://www.tiime.fr/affiliation) · [Affilae Tiime](https://app.affilae.com/fr/programme-affiliation-tiime) | 10 € à 290 € / conversion selon offre | Interdiction stricte achat de marque SEA (Google Ads) |
| **P1** | **Indy** | PA DGFiP (09/01/2026) | Affilae | [indy.fr/affiliation/](https://www.indy.fr/affiliation/) · [Affilae Indy](https://app.affilae.com/fr/programme-affiliation-indy-1) | Jusqu'à 300 €+ / conversion selon statut | Interdiction brand bidding SEA |
| **P1** | **Qonto** | PA DGFiP (18/12/2025) | Affilae / PartnerStack / financeAds | [qonto.com/fr/affiliate](https://qonto.com/fr/affiliate) · [Affilae Qonto](https://app.affilae.com/fr/programme-affiliation-qonto) | 50 € à 150 €+ / compte activé | Interdiction brand bidding SEA + conformité bancaire |
| **P1** | **Pennylane** | PA DGFiP (11/12/2025) | Affilae | [pennylane.com/fr/partenaires](https://www.pennylane.com/fr/partenaires) · [Affilae Pennylane](https://app.affilae.com/fr/programme-affiliation-pennylane-fr) | Performance par lead/client PME converti | Interdiction brand bidding SEA |
| **P2** | **Shine** | PA DGFiP (21/05/2026) | Affilae (+ parrainage) | [Affilae Shine](https://app.affilae.com/fr/programme-affiliation-shine) · [shine.fr/parrainage/](https://www.shine.fr/parrainage/) | 30 € à 100 €+ / compte validé | Interdiction brand bidding SEA |
| **P2** | **Abby** | PA DGFiP (29/01/2026) | Affilae | [abby.fr/partenaires](https://abby.fr/partenaires) · [Affilae Abby](https://app.affilae.com/fr/programme-affiliation-abby-1) | Commission sur abonnements Start/Plus/Premium | Interdiction brand bidding SEA |
| **P2** | **Axonaut** | PA DGFiP (08/01/2026) | Direct Axonaut | [axonaut.com/affiliation](https://axonaut.com/affiliation) | Jusqu'à 25 % récurrent (min. 300 €/client, cookie 90j) | Numéro SIREN requis |
| **P3** | **Freebe** | Solution Compatible (Super PDP) | Direct Rewardful | [freebe.me/formulaire/affiliation](https://www.freebe.me/formulaire/affiliation) | % récurrent 12 mois, cookie First-Touch 90j | Numéro SIREN requis |
| **Éditorial** | **Henrri** | Solution Compatible | Aucun programme public | [henrri.com/contact/](https://www.henrri.com/contact/) | 0 € (inclus pour impartialité L.111-7) | `rel="noopener noreferrer"` (sans `sponsored`) |

## 2. Procédure d'activation en 20 minutes (une fois le domaine `.fr` en ligne)

1. Créer un compte éditeur gratuit sur [app.affilae.com](https://app.affilae.com) en déclarant le domaine `.fr` déployé sur Cloudflare Pages.
2. Postuler en 1 batch aux **6 programmes Affilae** (`Tiime`, `Indy`, `Qonto`, `Pennylane`, `Shine`, `Abby`) en mettant en avant : *comparateur 100 % SEO/GEO par micro-métiers Factur-X 2027, zéro brand-bidding SEA, zéro pop-up, données vérifiées sur impots.gouv.fr*.
3. Postuler en direct sur **Axonaut** et **Freebe** (SIREN requis).
4. Copier chaque lien tracké approuvé dans `config/affiliates.json` → champ `tracking_url` → `git push` → déploiement Cloudflare Pages automatique en 20 secondes.
