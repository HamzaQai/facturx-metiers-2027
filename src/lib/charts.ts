import {
  formatEur,
  type VolumeCostCurveData,
  type TimelineProgressInfo,
  type Tco3YearProjection,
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
 * Uses CSS variables so Light & Dark mode update instantaneously with zero flicker.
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

  const ticks = [0, Math.round(data.maxCost / 3), Math.round((data.maxCost * 2) / 3), data.maxCost];
  const gridSvg = ticks
    .map((val) => {
      const y = yForCost(val);
      const label = val === 0 ? "0 €" : formatEur(val);
      return (
        `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${val === 0 ? "var(--chart-axis)" : "var(--chart-grid)"}" stroke-width="1"/>` +
        `<text x="${padL - 9}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="var(--chart-text)" font-size="10.5" font-family="Inter Variable, Inter, sans-serif" font-weight="500">${escapeXml(label)}</text>`
      );
    })
    .join("");

  const activeIdx = Math.max(0, data.volumes.indexOf(data.activeVolume));
  const activeX = xForIdx(activeIdx);
  const bandW = 68;
  const bandX = Math.max(padL - 8, Math.min(W - padR - bandW + 8, activeX - bandW / 2));
  const activeBandSvg =
    `<rect x="${bandX.toFixed(1)}" y="${padT - 6}" width="${bandW}" height="${plotH + 10}" rx="8" fill="var(--chart-band)" stroke="var(--chart-band-border)" stroke-width="1"/>` +
    `<line x1="${activeX.toFixed(1)}" y1="${padT - 6}" x2="${activeX.toFixed(1)}" y2="${padT + plotH}" stroke="var(--chart-band-border)" stroke-width="1" stroke-dasharray="3 3"/>`;

  const xLabels = ["1–10 / m", "11–50 / m", "51–100 / m", "100+ / m"];
  const xAxisSvg = xLabels
    .map((lbl, i) => {
      const x = xForIdx(i);
      const isAct = i === activeIdx;
      return `<text x="${x.toFixed(1)}" y="${H - 15}" text-anchor="middle" fill="${isAct ? "var(--accent-primary)" : "var(--chart-text)"}" font-size="11" font-family="Inter Variable, Inter, sans-serif" font-weight="${isAct ? "700" : "500"}">${escapeXml(lbl)}</text>`;
    })
    .join("");

  const overlapOffset = (seriesIdx: number, cost: number): number => {
    const sameCostRanks = data.series
      .map((s, idx) => ({ idx, val: s.points[0]?.effectiveAnnualCost }))
      .filter((x) => x.val === cost);
    if (sameCostRanks.length <= 1) return 0;
    return (seriesIdx - 1) * 2.2;
  };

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

      let pathsHtml = "";
      if (isTop1 && coords.length >= 2) {
        const areaPoints = [
          `M ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)}`,
          ...coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`),
          `L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)}`,
          "Z",
        ].join(" ");
        pathsHtml += `<path d="${areaPoints}" fill="${stroke}" fill-opacity="0.09"/>`;
      }

      for (let k = 0; k < coords.length - 1; k++) {
        const a = coords[k];
        const b = coords[k + 1];
        const isDashed = b.isCustomQuote;
        const midX = ((a.x + b.x) / 2).toFixed(1);
        const d =
          Math.abs(a.y - b.y) < 1
            ? `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
            : `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${midX} ${a.y.toFixed(1)}, ${midX} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        pathsHtml += `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeW}" stroke-linecap="round" ${isDashed ? 'stroke-dasharray="5 4" opacity="0.85"' : ""}/>`;
      }

      const nodesHtml = coords
        .map((c, idx) => {
          const isAct = c.i === activeIdx;
          const r = isAct ? 5.2 : isTop1 ? 4 : 3.4;
          const prev = idx > 0 ? coords[idx - 1] : null;
          const jumped = prev && c.cost > prev.cost + 5;
          let callout = "";
          if (c.isCustomQuote) {
            callout = `<text x="${(c.x - 4).toFixed(1)}" y="${Math.max(padT + 10, c.y - 10).toFixed(1)}" text-anchor="end" fill="#D97706" font-size="9.5" font-weight="700" font-family="Inter Variable, Inter, sans-serif">Sur devis &gt; 1 200/an</text>`;
          } else if (jumped) {
            callout = `<text x="${c.x.toFixed(1)}" y="${Math.max(padT + 10, c.y - 10).toFixed(1)}" text-anchor="middle" fill="${stroke}" font-size="9.5" font-weight="700" font-family="Inter Variable, Inter, sans-serif">${escapeXml(formatEur(c.cost))}</text>`;
          }
          return (
            `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${r}" fill="${isAct ? stroke : "var(--chart-node-bg)"}" stroke="${stroke}" stroke-width="${isAct ? 2.5 : 2}"/>` +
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
    <text x="${padL}" y="11" fill="var(--chart-text)" font-size="10" font-weight="600" font-family="Inter Variable, Inter, sans-serif">Coût annuel (${escapeXml(data.unitLabel)})</text>
  </svg>`;
}

/**
 * Pure deterministic SVG renderer for the 2026 -> 2027 Legal Reform Timeline with dynamic "Aujourd'hui" beacon.
 * Theme-aware via CSS variables (crisp in both Light and Dark mode).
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
    <line x1="${startX}" y1="${trackY}" x2="${endX}" y2="${trackY}" stroke="var(--chart-track)" stroke-width="5" stroke-linecap="round"/>
    <!-- Elapsed Track (Sept 2026 -> Today) -->
    <line x1="${startX}" y1="${trackY}" x2="${todayX.toFixed(1)}" y2="${trackY}" stroke="#10B981" stroke-width="5" stroke-linecap="round"/>
    <!-- Remaining Track highlight -->
    <line x1="${todayX.toFixed(1)}" y1="${trackY}" x2="${endX}" y2="${trackY}" stroke="var(--chart-rem)" stroke-width="5" stroke-linecap="round"/>

    <!-- Milestone 1: 1er sept. 2026 (Active) -->
    <circle cx="${startX}" cy="${trackY}" r="9" fill="var(--verified-bg)" stroke="#10B981" stroke-width="2.2"/>
    <path d="M ${startX - 3.5} ${trackY + 0.2} L ${startX - 1} ${trackY + 2.8} L ${startX + 4} ${trackY - 2.6}" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${startX - 16}" y="79" text-anchor="start" fill="var(--verified-ink)" font-size="11" font-weight="700" font-family="Inter Variable, Inter, sans-serif">1er sept. 2026</text>
    <text x="${startX - 16}" y="94" text-anchor="start" fill="var(--chart-strong)" font-size="10.5" font-weight="600" font-family="Inter Variable, Inter, sans-serif">Réception PA · En vigueur</text>

    <!-- Dynamic Today Beacon -->
    <line x1="${todayX.toFixed(1)}" y1="${trackY - 22}" x2="${todayX.toFixed(1)}" y2="${trackY - 8}" stroke="var(--accent-primary)" stroke-width="1.5"/>
    <circle cx="${todayX.toFixed(1)}" cy="${trackY}" r="11" fill="var(--accent-primary)" fill-opacity="0.18"/>
    <circle cx="${todayX.toFixed(1)}" cy="${trackY}" r="5.5" fill="var(--accent-primary)" stroke="var(--chart-node-bg)" stroke-width="2"/>
    <rect x="${pillX.toFixed(1)}" y="7" width="${pillW}" height="21" rx="6" fill="var(--accent-primary)"/>
    <text x="${(pillX + pillW / 2).toFixed(1)}" y="21" text-anchor="middle" fill="#FFFFFF" font-size="10.2" font-weight="700" font-family="Inter Variable, Inter, sans-serif">Aujourd'hui · J-${info.daysUntil2027}</text>

    <!-- Milestone 2: 1er sept. 2027 (Deadline) -->
    <circle cx="${endX}" cy="${trackY}" r="9" fill="var(--accent-soft)" stroke="var(--accent-primary)" stroke-width="2.2"/>
    <circle cx="${endX}" cy="${trackY}" r="3.2" fill="var(--accent-primary)"/>
    <text x="${endX + 16}" y="79" text-anchor="end" fill="var(--accent-primary)" font-size="11" font-weight="700" font-family="Inter Variable, Inter, sans-serif">1er sept. 2027</text>
    <text x="${endX + 16}" y="94" text-anchor="end" fill="var(--chart-strong)" font-size="10.5" font-weight="600" font-family="Inter Variable, Inter, sans-serif">Émission PME &amp; Micro</text>
  </svg>`;
}

/**
 * Pure deterministic Ramp / Stripe-style 3-Year TCO Stacked Bar SVG (Year 1 vs Years 2–3).
 * Exposes step-ups and 3-year discounts visually with zero JS charting dependency and full Dark/Light token support.
 */
export function renderTco3YearSvg(data: Tco3YearProjection): string {
  const W = 580;
  const rowH = 58;
  const padT = 26;
  const padB = 18;
  const H = padT + Math.max(1, data.rows.length) * rowH + padB;
  const labelW = 112;
  const rightPad = 118;
  const trackW = W - labelW - rightPad;

  const headerLegend = `
    <g font-family="Inter Variable, Inter, sans-serif" font-size="10" font-weight="600" fill="var(--chart-text)">
      <text x="${labelW}" y="14">Coût cumulé 36 mois (${escapeXml(data.unitLabel)})</text>
      <rect x="${W - 216}" y="5" width="9" height="9" rx="2.5" fill="var(--accent-primary)" fill-opacity="0.92"/>
      <text x="${W - 203}" y="13">An 1</text>
      <rect x="${W - 166}" y="5" width="9" height="9" rx="2.5" fill="var(--accent-primary)" fill-opacity="0.52"/>
      <text x="${W - 153}" y="13">An 2</text>
      <rect x="${W - 116}" y="5" width="9" height="9" rx="2.5" fill="var(--accent-primary)" fill-opacity="0.28"/>
      <text x="${W - 103}" y="13">An 3</text>
    </g>
  `;

  const rowsSvg = data.rows
    .map((row, idx) => {
      const y = padT + idx * rowH;
      const barY = y + 12;
      const barH = 22;
      const brand = getBrandVisual(row.platformId);
      const baseColor = idx === 0 ? brand.accent : idx === 1 ? brand.accent : "#64748B";
      const safeMax = Math.max(1, data.max3YearTotal);

      let barContent = "";
      if (row.total3Years === 0 && !row.isCustomQuote) {
        barContent = `
          <rect x="${labelW}" y="${barY}" width="${trackW}" height="${barH}" rx="6" fill="var(--chart-grid)"/>
          <rect x="${labelW}" y="${barY}" width="18" height="${barH}" rx="6" fill="#10B981"/>
          <text x="${labelW + 26}" y="${barY + 14.5}" fill="var(--verified-ink)" font-size="10.5" font-weight="700" font-family="Inter Variable, Inter, sans-serif">0 € sur 36 mois</text>
        `;
      } else {
        const w1 = Math.max(0, (row.year1Cost / safeMax) * trackW);
        const w2 = Math.max(0, (row.year2Cost / safeMax) * trackW);
        const w3 = Math.max(0, (row.year3Cost / safeMax) * trackW);
        const totalW = Math.min(trackW, w1 + w2 + w3);
        const x2 = labelW + w1;
        const x3 = labelW + w1 + w2;

        const seg1 =
          w1 > 0.5
            ? `<rect x="${labelW.toFixed(1)}" y="${barY}" width="${Math.max(4, w1 - 1).toFixed(1)}" height="${barH}" rx="4" fill="${baseColor}" fill-opacity="0.92"/>`
            : "";
        const seg2 =
          w2 > 0.5
            ? `<rect x="${(x2 + 1).toFixed(1)}" y="${barY}" width="${Math.max(4, w2 - 1).toFixed(1)}" height="${barH}" rx="3" fill="${baseColor}" fill-opacity="0.56"/>`
            : "";
        const seg3 =
          w3 > 0.5
            ? `<rect x="${(x3 + 1).toFixed(1)}" y="${barY}" width="${Math.max(4, w3 - 1).toFixed(1)}" height="${barH}" rx="4" fill="${baseColor}" fill-opacity="0.32"/>`
            : "";

        const inlineTag =
          totalW < trackW - 115
            ? `<text x="${(labelW + totalW + 8).toFixed(1)}" y="${barY + 14.5}" fill="var(--chart-text)" font-size="9.5" font-weight="600" font-family="JetBrains Mono Variable, monospace">${escapeXml(
                row.year1Cost === row.year2Cost
                  ? `3× ${formatEur(row.year1Cost)}`
                  : `${formatEur(row.year1Cost)} → ${formatEur(row.year2Cost)}/an`
              )}</text>`
            : "";

        barContent = `
          <rect x="${labelW}" y="${barY}" width="${trackW}" height="${barH}" rx="6" fill="var(--chart-grid)"/>
          ${seg1}${seg2}${seg3}${inlineTag}
        `;
      }

      const totalLabel = row.isCustomQuote
        ? "Sur devis"
        : row.total3Years === 0
          ? "0 €"
          : formatEur(row.total3Years);
      const totalColor =
        row.total3Years === 0 && !row.isCustomQuote ? "var(--verified-ink)" : "var(--chart-strong)";

      return `
        <g>
          <text x="6" y="${barY + 10}" fill="var(--chart-strong)" font-size="11.5" font-weight="700" font-family="Inter Variable, Inter, sans-serif">#${row.rank} ${escapeXml(row.platformName)}</text>
          <text x="6" y="${barY + 23}" fill="var(--chart-text)" font-size="9.5" font-weight="500" font-family="Inter Variable, Inter, sans-serif">${escapeXml(row.tierName.slice(0, 17))}</text>
          ${barContent}
          <text x="${W - 6}" y="${barY + 11}" text-anchor="end" fill="${totalColor}" font-size="12" font-weight="700" font-family="JetBrains Mono Variable, monospace">${escapeXml(totalLabel)}</text>
          <text x="${W - 6}" y="${barY + 23.5}" text-anchor="end" fill="var(--chart-text)" font-size="9.2" font-weight="600" font-family="Inter Variable, Inter, sans-serif">${escapeXml(row.deltaTag)}</text>
        </g>
      `;
    })
    .join("");

  return `<svg viewBox="0 0 ${W} ${H}" width="100%" class="block h-auto w-full select-none" role="img" aria-label="Projection TCO cumulé sur 3 ans (${escapeXml(data.unitLabel)}) pour le Top 3">
    ${headerLegend}
    ${rowsSvg}
  </svg>`;
}
