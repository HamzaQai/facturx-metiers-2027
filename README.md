# Baromètre Factur-X — Simulateur & Comparateur PA par Métier (2026-2027)

Site statique ultra-rapide (Astro 5 + Tailwind CSS v4, zéro backend, zéro base de données, zéro PII collectée) prêt pour déploiement **0 €/mois** sur **Cloudflare Pages**.

## Caractéristiques clés
- **Simulateur interactif 4 clics** au-dessus de la ligne de flottaison (100 % navigateur, URL partageable `?statut=...&metier=...&volume=...&banque=...&ec=...`).
- **9 acteurs vérifiés le 13 décembre 2026** directement sur le registre officiel DGFiP (`impots.gouv.fr`) et les pages tarifaires publiques : 7 Plateformes Agréées (Tiime, Indy, Qonto, Shine, Pennylane, Abby, Axonaut) + 2 Solutions Compatibles (Freebe, Henrri).
- **51 pages statiques SEO & GEO** : Accueil + 28 pages Métiers (`/metier/*`) + 12 Duels comparatifs (`/comparatif/*`) + 6 Guides Statuts (`/statut/*`) + Annuaire PA + Calendrier 2026-2027 + Méthodologie L.111-7 + Mentions légales.
- **GEO & SEO natifs** : `sitemap.xml`, `llms.txt`, `robots.txt` (OAI-SearchBot / PerplexityBot / ClaudeBot / Googlebot), JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`, `ItemList`, `Article`).
- **Affiliation découplée** : 100 % pilotée via [`config/affiliates.json`](./config/affiliates.json) (`rel="sponsored noopener noreferrer"` + UTMs automatiques).

## Commandes
```powershell
npm install
npm run dev      # Serveur local http://localhost:4321
npm run verify   # Build statique + tests unitaires + audit complet dist/
```

## Déploiement Cloudflare Pages (0 €/mois)
- **Framework preset** : `Astro`
- **Build command** : `npm run build`
- **Build output directory** : `dist`
- Avant mise en production : remplacer `https://barometre-facturx.fr` dans `astro.config.mjs`, `src/config/site.ts` et `public/robots.txt` par votre domaine `.fr` acheté, et compléter les mentions éditeur dans `src/pages/mentions-legales.astro`.
