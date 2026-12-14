import type { APIRoute } from "astro";
import { SITE } from "../config/site";
import { ALL_ANALYSES, getLatestAnalysesLastMod } from "../data/analyses";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc2822(isoDate: string): string {
  const d = new Date(`${isoDate}T08:00:00Z`);
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

export const GET: APIRoute = () => {
  const sorted = [...ALL_ANALYSES].sort((a, b) => b.dateModified.localeCompare(a.dateModified));
  const lastBuild = toRfc2822(getLatestAnalysesLastMod());

  const itemsXml = sorted
    .map((a) => {
      const link = `${SITE.url}/analyses/${a.slug}/`;
      return `    <item>
      <title>${escapeXml(a.seoTitle)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${toRfc2822(a.dateModified)}</pubDate>
      <category>${escapeXml(a.category)}</category>
      <description>${escapeXml(a.keyVerdict)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.brand)} — Analyses &amp; Bulletins Factur-X 2027</title>
    <link>${SITE.url}/analyses/</link>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml("Dossiers chiffrés et bulletins hebdomadaires vérifiés sur les Plateformes Agréées (PA) DGFiP Factur-X 2026-2027, tarifs HT/TTC et sanctions CGI.")}</description>
    <language>fr-FR</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${itemsXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
