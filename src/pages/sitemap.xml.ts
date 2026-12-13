import type { APIRoute } from "astro";
import { SITE } from "../config/site";
import { METIERS } from "../data/metiers";
import { COMPARATIFS } from "../data/comparatifs";
import { STATUT_GUIDES } from "../data/statuts";

export const GET: APIRoute = () => {
  const staticPaths = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/plateformes-agreees/", priority: "0.9", changefreq: "weekly" },
    { path: "/calendrier-2026-2027/", priority: "0.9", changefreq: "monthly" },
    { path: "/amende-facture-electronique/", priority: "0.9", changefreq: "monthly" },
    { path: "/journal-des-prix/", priority: "0.85", changefreq: "weekly" },
    { path: "/integrer/", priority: "0.7", changefreq: "monthly" },
    { path: "/methodologie/", priority: "0.6", changefreq: "monthly" },
    { path: "/mentions-legales/", priority: "0.3", changefreq: "yearly" },
    ...METIERS.map((m) => ({
      path: `/metier/${m.slug}/`,
      priority: "0.85",
      changefreq: "monthly",
    })),
    ...COMPARATIFS.map((c) => ({
      path: `/comparatif/${c.slug}/`,
      priority: "0.8",
      changefreq: "monthly",
    })),
    ...STATUT_GUIDES.map((s) => ({
      path: `/statut/${s.slug}/`,
      priority: "0.85",
      changefreq: "monthly",
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPaths
  .map(
    (entry) => `  <url>
    <loc>${new URL(entry.path, SITE.url).toString()}</loc>
    <lastmod>${SITE.lastVerified}</lastmod>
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
