import {
  formatEur,
  type VolumeCostCurveData,
  type TimelineProgressInfo,
} from "./scoring.ts";
import { getBrandVisual } from "./brands.ts";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Pure deterministic SVG renderer for the 12-Month Annual Cost Curve by Invoice Volume.
 * Shared verbatim between SSR Astro and client-side interactive updates (strict CSP safe).
 */
export function renderVolumeCostCurveSvg(data: VolumeCostCurveData): string {
  const W = 620;
  const H = 228;
  const padL = 56;
  const padR = 26;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const volCount = data.volumes.length;
  const xForIdx = (i: number) => padL + (i / (volCount - 1)) * plotW;
  const yForCost = (cost: number) => {
    const ratio = Math.min(1, Math.max(0, cost / data.maxCost));
    return padT + plotH - ratio * plotH;
  };

  // Horizontal grid lines (4 crisp ticks: 0, 1/3, 2/3, max)
  const ticks = [0, Math.round(data.maxCost / 3), Math.round((data.maxCost * 2) / 3), data.maxCost];
  const gridSvg = ticks
    .map((val) => {
      const y = yForCost(val);
      const label = val === 0 ? "0 €" : formatEur(val);
      return (
        `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${val === 0 ? "#CBD5E1" : "#EEF2F6"}" stroke-width="1"/>` +
        `<text x="${padL - 9}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#64748B" font-size="10.5" font-family="Inter Variable, Inter, sans-serif" font-weight="500">${escapeXml(label)}</text>`
      );
    })
    .join("");

  // Active volume vertical highlight band
  const activeIdx = Math.max(0, data.volumes.indexOf(data.activeVolume));
  const activeX = xForIdx(activeIdx);
  const bandW = 68;
  const bandX = Math.max(padL - 8, Math.min(W - padR - bandW + 8, activeX - bandW / 2));
  const activeBandSvg =
    `<rect x="${bandX.toFixed(1)}" y="${padT - 6}" width="${bandW}" height="${plotH + 10}" rx="8" fill="#EFF6FF" fill-opacity="0.72" stroke="#BFDBFE" stroke-width="1"/>` +
    `<line x1="${activeX.toFixed(1)}" y1="${padT - 6}" x2="${activeX.toFixed(1)}" y2="${padT + plotH}" stroke="#93C5FD" stroke-width="1" stroke-dasharray="3 3"/>`;

  // X-axis labels
  const xLabels = ["1–10 / m", "11–50 / m", "51–100 / m", "100+ / m"];
  const xAxisSvg = xLabels
    .map((lbl, i) => {
      const x = xForIdx(i);
      const isAct = i === activeIdx;
      return `<text x="${x.toFixed(1)}" y="${H - 15}" text-anchor="middle" fill="${isAct ? "#1D4ED8" : "#64748B"}" font-size="11" font-family="Inter Variable, Inter, sans-serif" font-weight="${isAct ? "700" : "500"}">${escapeXml(lbl)}</text>`;
    })
    .join("");

  // Subtle vertical offset when multiple lines share identical cost at the same point (e.g. two 0 € PA platforms)
  // so every line & node remains cleanly distinguishable visually!
  const overlapOffset = (seriesIdx: number, cost: number): number => {
    const sameCostRanks = data.series
      .map((s, idx) => ({ idx, val: s.points[0]?.effectiveAnnualCost }))
      .filter((x) => x.val === cost);
    if (sameCostRanks.length <= 1) return 0;
    return (seriesIdx - 1) * 2.2;
  };

  // Render series from #3 -> #2 -> #1 so #1 always sits crisply on top
  const orderedSeries = [...data.series].reverse();
  const seriesSvg = orderedSeries
    .map((s) => {
      const brand = getBrandVisual(s.platformId);
      const isTop1 = s.rank === 1;
      const stroke = isTop1 ? brand.accent : s.rank === 2 ? brand.accent : "#64748B";
      const strokeW = isTop1 ? 2.8 : 2.1;
      const dy = overlapOffset(s.rank - 1, s.points[activeIdx]?.effectiveAnnualCost ?? -1);

      const coords = s.points
        .map((pt, i) => {
          if (pt.effectiveAnnualCost === null) return null;
          return {
            i,
            x: xForIdx(i),
            y: yForCost(pt.effectiveAnnualCost) + dy,
            cost: pt.effectiveAnnualCost,
            tierName: pt.tierName,
            isCustomQuote: pt.isCustomQuote,
          };
        })
        .filter((c): c is NonNullable<typeof c> => c !== null);

      if (coords.length === 0) return "";

      // Build crisp stepped-elbow or smooth linear segments; dashed when transitioning into custom-quote (> 1 200/an)
      let pathsHtml = "";
      if (isTop1 && coords.length >= 2) {
        const areaPoints = [
          `M ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)}`,
          ...coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`),
          `L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)}`,
          "Z",
        ].join(" ");
        pathsHtml += `<path d="${areaPoints}" fill="${stroke}" fill-opacity="0.07"/>`;
      }

      for (let k = 0; k < coords.length - 1; k++) {
        const a = coords[k];
        const b = coords[k + 1];
        const isDashed = b.isCustomQuote;
        // Subtle step-smooth cubic path so tier jumps read cleanly like Stripe Billing charts
        const midX = ((a.x + b.x) / 2).toFixed(1);
        const d =
          Math.abs(a.y - b.y) < 1
            ? `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
            : `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${midX} ${a.y.toFixed(1)}, ${midX} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        pathsHtml += `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeW}" stroke-linecap="round" ${isDashed ? 'stroke-dasharray="5 4" opacity="0.8"' : ""}/>`;
      }

      // Data nodes with crisp white halo + jump label on tier transitions
      const nodesHtml = coords
        .map((c, idx) => {
          const isAct = c.i === activeIdx;
          const r = isAct ? 5.2 : isTop1 ? 4 : 3.4;
          const prev = idx > 0 ? coords[idx - 1] : null;
          const jumped = prev && c.cost > prev.cost + 5;
          let callout = "";
          if (c.isCustomQuote) {
            callout = `<text x="${(c.x - 4).toFixed(1)}" y="${Math.max(padT + 10, c.y - 10).toFixed(1)}" text-anchor="end" fill="#B45309" font-size="9.5" font-weight="700" font-family="Inter Variable, Inter, sans-serif">Sur devis &gt; 1 200/an</text>`;
          } else if (jumped) {
            callout = `<text x="${c.x.toFixed(1)}" y="${Math.max(padT + 10, c.y - 10).toFixed(1)}" text-anchor="middle" fill="${stroke}" font-size="9.5" font-weight="700" font-family="Inter Variable, Inter, sans-serif">${escapeXml(formatEur(c.cost))}</text>`;
          }
          return (
            `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${r}" fill="${isAct ? stroke : "#FFFFFF"}" stroke="${stroke}" stroke-width="${isAct ? 2.5 : 2}"/>` +
            callout
          );
        })
        .join("");

      return pathsHtml + nodesHtml;
    })
    .join("");

  return `<svg viewBox="0 0 ${W} ${H}" width="100%" class="block h-auto w-full select-none" role="img" aria-label="Courbe du coût annuel sur 12 mois selon le volume de factures (${escapeXml(data.unitLabel)})">
    ${activeBandSvg}
    ${gridSvg}
    ${xAxisSvg}
    ${seriesSvg}
    <text x="${padL}" y="11" fill="#64748B" font-size="10" font-weight="600" font-family="Inter Variable, Inter, sans-serif">Coût annuel (${escapeXml(data.unitLabel)})</text>
  </svg>`;
}

/**
 * Pure deterministic SVG renderer for the 2026 -> 2027 Legal Reform Timeline with dynamic "Aujourd'hui" beacon.
 */
export function renderLegalTimelineSvg(info: TimelineProgressInfo): string {
  const W = 440;
  const H = 112;
  const startX = 30;
  const endX = W - 30;
  const span = endX - startX;
  const trackY = 52;
  const todayX = startX + (info.percentElapsed / 100) * span;
  const pillW = 104;
  const pillX = Math.max(8, Math.min(W - pillW - 8, todayX - pillW / 2));

  return `<svg viewBox="0 0 ${W} ${H}" width="100%" class="block h-auto w-full select-none" role="img" aria-label="Frise du calendrier légal Factur-X 2026 vers 2027 : J-${info.daysUntil2027} avant l'émission obligatoire PME et micro-entreprises">
    <!-- Base Track -->
    <line x1="${startX}" y1="${trackY}" x2="${endX}" y2="${trackY}" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
    <!-- Elapsed Track (Sept 2026 -> Today) -->
    <line x1="${startX}" y1="${trackY}" x2="${todayX.toFixed(1)}" y2="${trackY}" stroke="#10B981" stroke-width="5" stroke-linecap="round"/>
    <!-- Remaining Track highlight -->
    <line x1="${todayX.toFixed(1)}" y1="${trackY}" x2="${endX}" y2="${trackY}" stroke="#BFDBFE" stroke-width="5" stroke-linecap="round"/>

    <!-- Milestone 1: 1er sept. 2026 (Active) -->
    <circle cx="${startX}" cy="${trackY}" r="9" fill="#ECFDF5" stroke="#059669" stroke-width="2.2"/>
    <path d="M ${startX - 3.5} ${trackY + 0.2} L ${startX - 1} ${trackY + 2.8} L ${startX + 4} ${trackY - 2.6}" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${startX - 16}" y="79" text-anchor="start" fill="#047857" font-size="11" font-weight="700" font-family="Inter Variable, Inter, sans-serif">1er sept. 2026</text>
    <text x="${startX - 16}" y="94" text-anchor="start" fill="#0F172A" font-size="10.5" font-weight="600" font-family="Inter Variable, Inter, sans-serif">Réception PA · En vigueur</text>

    <!-- Dynamic Today Beacon (dedicated top lane -> zero collision at any date of the year) -->
    <line x1="${todayX.toFixed(1)}" y1="${trackY - 22}" x2="${todayX.toFixed(1)}" y2="${trackY - 8}" stroke="#1D4ED8" stroke-width="1.5"/>
    <circle cx="${todayX.toFixed(1)}" cy="${trackY}" r="11" fill="#1D4ED8" fill-opacity="0.14"/>
    <circle cx="${todayX.toFixed(1)}" cy="${trackY}" r="5.5" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2"/>
    <rect x="${pillX.toFixed(1)}" y="7" width="${pillW}" height="21" rx="6" fill="#1D4ED8"/>
    <text x="${(pillX + pillW / 2).toFixed(1)}" y="21" text-anchor="middle" fill="#FFFFFF" font-size="10.2" font-weight="700" font-family="Inter Variable, Inter, sans-serif">Aujourd'hui · J-${info.daysUntil2027}</text>

    <!-- Milestone 2: 1er sept. 2027 (Deadline) -->
    <circle cx="${endX}" cy="${trackY}" r="9" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.2"/>
    <circle cx="${endX}" cy="${trackY}" r="3.2" fill="#1D4ED8"/>
    <text x="${endX + 16}" y="79" text-anchor="end" fill="#1D4ED8" font-size="11" font-weight="700" font-family="Inter Variable, Inter, sans-serif">1er sept. 2027</text>
    <text x="${endX + 16}" y="94" text-anchor="end" fill="#0F172A" font-size="10.5" font-weight="600" font-family="Inter Variable, Inter, sans-serif">Émission PME &amp; Micro</text>
  </svg>`;
}
