# Pack d'Onboarding Affiliation & Monétisation — Baromètre Factur-X

> **Site live en production :** `https://facturx-metiers-2027.pages.dev/` (GitHub : `https://github.com/HamzaQai/facturx-metiers-2027` · Cloudflare Pages 0 €/mois · mise à jour automatique à chaque `git push`).  
> **Dernière vérification des programmes :** 13 décembre 2026 (`config/affiliates.json`).

---

## 1. Programmes à activer (1 compte Affilae débloque 6 marques d'un coup)

| Priorité | Plateforme | Statut DGFiP | Réseau | URL d'inscription directe | Commission constatée | Règle critique |
|---|---|---|---|---|---|---|
| **P1** | **Tiime** | PA DGFiP (`18/12/2025`) | **Affilae** | [Affilae Tiime](https://app.affilae.com/fr/programme-affiliation-tiime) · [tiime.fr/affiliation](https://www.tiime.fr/affiliation) | 10 € à 290 € / conversion | SEA brand bidding strictement interdit |
| **P1** | **Indy** | PA DGFiP (`09/01/2026`) | **Affilae** | [Affilae Indy](https://app.affilae.com/fr/programme-affiliation-indy-1) · [indy.fr/affiliation/](https://www.indy.fr/affiliation/) | Jusqu'à 300 €+ / conversion | SEA brand bidding interdit |
| **P1** | **Qonto** | PA DGFiP (`18/12/2025`) | **Affilae** / PartnerStack | [Affilae Qonto](https://app.affilae.com/fr/programme-affiliation-qonto) · [qonto.com/fr/affiliate](https://qonto.com/fr/affiliate) | 50 € à 150 €+ / compte activé | SEA interdit + conformité bancaire |
| **P1** | **Pennylane** | PA DGFiP (`11/12/2025`) | **Affilae** | [Affilae Pennylane](https://app.affilae.com/fr/programme-affiliation-pennylane-fr) · [pennylane.com/fr/partenaires](https://www.pennylane.com/fr/partenaires) | Performance par lead/client PME | SEA interdit, ne pas promettre d'EC inclus |
| **P2** | **Shine** | PA DGFiP (`21/05/2026`) | **Affilae** | [Affilae Shine](https://app.affilae.com/fr/programme-affiliation-shine) · [shine.fr/parrainage/](https://www.shine.fr/parrainage/) | 30 € à 100 €+ / compte validé | SEA interdit, afficher plafonds Free |
| **P2** | **Abby** | PA DGFiP (`29/01/2026`) | **Affilae** | [Affilae Abby](https://app.affilae.com/fr/programme-affiliation-abby-1) · [abby.fr/partenaires](https://abby.fr/partenaires) | Commission Start / Plus / Premium | SEA interdit |
| **P2** | **Axonaut** | PA DGFiP (`08/01/2026`) | **Direct Axonaut** | [axonaut.com/affiliation#inscription](https://axonaut.com/affiliation#inscription) | 15 % → 25 % récurrent (min. **300 €/client**, cookie 90j) | **SIREN requis** · lien immédiat |
| **P3** | **Freebe** | Solution Compatible (Super PDP) | **Direct Rewardful** | [freebe.me/formulaire/affiliation](https://www.freebe.me/formulaire/affiliation) | % récurrent 12 mois (cookie First-Touch 90j) | Courte vidéo écran + SIREN |
| **Éditorial** | **Henrri** | Solution Compatible | Aucun programme public | — | 0 € (impartialité L.111-7) | Toujours `active_affiliate: false` |

---

## 2. Pitch Éditeur Prêt à Copier-Coller (Affilae, Axonaut, Freebe)

> **Nom du média :** Baromètre Factur-X (édité par Intelliacore)  
> **URL :** `https://facturx-metiers-2027.pages.dev/` *(à mettre à jour avec le domaine définitif dès l'achat)*  
> **Thématique :** Comparateur indépendant & simulateur 4 clics des Plateformes Agréées (PA / ex-PDP) pour la réforme Factur-X 2026–2027.  
> **Description (copier-coller dans les candidatures) :**  
> *Baromètre Factur-X est un comparateur éditorial indépendant dédié à la réforme de la facturation électronique 2026–2027 (55 pages statiques, 28 guides micro-métiers BTP/IT/Santé/Commerce/Architecture, 12 duels, calculateur d'amendes CGI et simulateur 4 clics 100 % navigateur). Toutes les données sont vérifiées sur le registre officiel DGFiP (impots.gouv.fr) et les grilles publiques des éditeurs, avec transparence stricte L.111-7 / D.111-7. Acquisition 100 % organique SEO & GEO (ChatGPT Search / Perplexity / Google), zéro achat de marque SEA (Google Ads), zéro pop-up agressif, zéro collecte de données personnelles.*

---

## 3. Activation en 1 Commande (dès réception de vos liens trackés)

Dès que vous recevez un ou plusieurs liens trackés (`https://...`), exécutez **1 seule commande PowerShell** : le script valide chaque domaine autorisé (`allowed_hosts`), active `active_affiliate: true` + `rel="sponsored noopener noreferrer"`, relance `npm run verify` (build + 11 suites de tests sur les 1 536 combinaisons) et déploie automatiquement sur Cloudflare Pages :

```powershell
Set-Location C:\Antigravity\facturx-metiers-2027
.\scripts\activate_affiliates.ps1 `
  -TiimeUrl "https://..." `
  -IndyUrl "https://..." `
  -QontoUrl "https://..." `
  -PennylaneUrl "https://..." `
  -ShineUrl "https://..." `
  -AbbyUrl "https://..." `
  -AxonautUrl "https://..." `
  -FreebeUrl "https://..." `
  -Push
```

*(Vous pouvez activer 1 seule marque immédiatement — par exemple `-AxonautUrl` qui donne un lien instantané — puis ajouter les 6 liens Affilae au fur et à mesure de leur validation.)*

---

## 4. Bascule du Domaine Définitif en 1 Commande

Une fois votre domaine acheté (ex. `barometre-facturx.com` sur Cloudflare Registrar ou `barometre-facturx.fr` sur OVH) et connecté dans Cloudflare Pages (`Custom domains`), mettez à jour les canonicals, `sitemap.xml` et `robots.txt` en 1 commande :

```powershell
Set-Location C:\Antigravity\facturx-metiers-2027
.\scripts\set_domain.ps1 -Domain "barometre-facturx.com" -Push
```
