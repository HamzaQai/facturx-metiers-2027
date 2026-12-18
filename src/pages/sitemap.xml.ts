import type { APIRoute } from "astro";
import { SITE } from "../config/site";
import { METIERS } from "../data/metiers";
import { COMPARATIFS } from "../data/comparatifs";
import { STATUT_GUIDES } from "../data/statuts";
import { ALL_ANALYSES, getLatestAnalysesLastMod } from "../data/analyses";

export const GET: APIRoute = () => {
  const analysesLastMod = getLatestAnalysesLastMod();

  const entries = [
    { path: "/", lastmod: analysesLastMod, priority: "1.0", changefreq: "weekly" },
    { path: "/analyses/", lastmod: analysesLastMod, priority: "0.95", changefreq: "weekly" },
    { path: "/plateformes-agreees/", lastmod: SITE.lastVerified, priority: "0.9", changefreq: "weekly" },
    { path: "/calendrier-2026-2027/", lastmod: SITE.lastVerified, priority: "0.9", changefreq: "monthly" },
    { path: "/amende-facture-electronique/", lastmod: SITE.lastVerified, priority: "0.9", changefreq: "monthly" },
    { path: "/journal-des-prix/", lastmod: SITE.lastVerified, priority: "0.85", changefreq: "weekly" },
    { path: "/kit-facturx-2027/", lastmod: SITE.lastVerified, priority: "0.8", changefreq: "monthly" },
    { path: "/integrer/", lastmod: SITE.lastVerified, priority: "0.7", changefreq: "monthly" },
    { path: "/methodologie/", lastmod: SITE.lastVerified, priority: "0.6", changefreq: "monthly" },
    { path: "/mentions-legales/", lastmod: SITE.lastVerified, priority: "0.3", changefreq: "yearly" },
    ...ALL_ANALYSES.map((a) => ({
      path: `/analyses/${a.slug}/`,
      lastmod: a.dateModified,
      priority: a.isWeeklyBulletin ? "0.9" : "0.88",
      changefreq: a.isWeeklyBulletin ? "weekly" : "monthly",
    })),
    ...METIERS.map((m) => ({
      path: `/metier/${m.slug}/`,
      lastmod: SITE.lastVerified,
      priority: "0.85",
      changefreq: "monthly",
    })),
    ...COMPARATIFS.map((c) => ({
      path: `/comparatif/${c.slug}/`,
      lastmod: SITE.lastVerified,
      priority: "0.8",
      changefreq: "monthly",
    })),
    ...STATUT_GUIDES.map((s) => ({
      path: `/statut/${s.slug}/`,
      lastmod: SITE.lastVerified,
      priority: "0.85",
      changefreq: "monthly",
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${new URL(entry.path, SITE.url).toString()}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
