import fs from "node:fs";
import path from "node:path";
import { PLATFORMS } from "../src/data/platforms.ts";
import { SITE, getDaysUntil2027, getPenaltyScheduleForDate } from "../src/config/site.ts";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const HISTORY_DIR = path.join(ROOT, "data", "history");
const SNAPSHOTS_FILE = path.join(HISTORY_DIR, "weekly-snapshots.json");
const CHANGED_URLS_FILE = path.join(HISTORY_DIR, "last-changed-urls.json");
const BULLETINS_FILE = path.join(ROOT, "src", "data", "weeklyBulletins.json");
const LIVE_BAROMETER_SLUG = "barometre-tarifs-pa-facturx";
const MAX_ARCHIVED_BULLETINS = 12;

/** Returns ISO 8601 week identifier e.g. "2026-W51" (UTC) */
export function getIsoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function toIsoDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function buildPlatformSnapshot(platforms = PLATFORMS) {
  return Object.fromEntries(
    platforms.map((p) => {
      const sorted = [...p.tiers].sort((a, b) => a.annualTtc - b.annualTtc);
      const minTier = sorted[0];
      return [
        p.id,
        {
          name: p.name,
          paStatus: p.paStatus,
          dgfipRegistrationDate: p.dgfipRegistrationDate,
          minAnnualHt: minTier.annualHt,
          minAnnualTtc: minTier.annualTtc,
          tiers: Object.fromEntries(
            p.tiers.map((t) => [
              t.id,
              {
                name: t.name,
                annualHt: t.annualHt,
                annualTtc: t.annualTtc,
              },
            ])
          ),
        },
      ];
    })
  );
}

/**
 * Computes exact diffs across platforms AND union of tier IDs (added, removed, repriced)
 * so adding a new free tier or deleting a tier is NEVER silently dropped.
 */
export function diffSnapshots(prev, curr) {
  const priceChanges = [];
  const statusChanges = [];
  if (!prev || !prev.platforms) {
    return { priceChanges, statusChanges };
  }

  const allPlatformIds = new Set([
    ...Object.keys(prev.platforms ?? {}),
    ...Object.keys(curr.platforms ?? {}),
  ]);

  for (const pid of allPlatformIds) {
    const prevP = prev.platforms?.[pid];
    const currP = curr.platforms?.[pid];

    if (!prevP && currP) {
      statusChanges.push({
        platformId: pid,
        platformName: currP.name,
        kind: "added",
        summary: `${currP.name} ajouté au baromètre (${currP.paStatus}).`,
      });
      continue;
    }
    if (prevP && !currP) {
      statusChanges.push({
        platformId: pid,
        platformName: prevP.name,
        kind: "removed",
        summary: `${prevP.name} retiré du baromètre.`,
      });
      continue;
    }

    if (prevP.paStatus !== currP.paStatus || prevP.dgfipRegistrationDate !== currP.dgfipRegistrationDate) {
      statusChanges.push({
        platformId: pid,
        platformName: currP.name,
        kind: "pa_status",
        oldStatus: prevP.paStatus,
        newStatus: currP.paStatus,
        summary: `${currP.name} : passage de ${prevP.paStatus} à ${currP.paStatus}${currP.dgfipRegistrationDate ? ` (DGFiP ${currP.dgfipRegistrationDate})` : ""}.`,
      });
    }

    const allTierIds = new Set([
      ...Object.keys(prevP.tiers ?? {}),
      ...Object.keys(currP.tiers ?? {}),
    ]);
    for (const tid of allTierIds) {
      const prevT = prevP.tiers?.[tid];
      const currT = currP.tiers?.[tid];
      if (!prevT && currT) {
        priceChanges.push({
          platformId: pid,
          platformName: currP.name,
          tierId: tid,
          tierName: currT.name,
          kind: "tier_added",
          oldAnnualHt: null,
          newAnnualHt: currT.annualHt,
          oldAnnualTtc: null,
          newAnnualTtc: currT.annualTtc,
          deltaHt: currT.annualHt,
          summary: `${currP.name} : nouveau palier ${currT.name} à ${currT.annualHt} € HT/an (${currT.annualTtc} € TTC/an).`,
        });
      } else if (prevT && !currT) {
        priceChanges.push({
          platformId: pid,
          platformName: currP.name,
          tierId: tid,
          tierName: prevT.name,
          kind: "tier_removed",
          oldAnnualHt: prevT.annualHt,
          newAnnualHt: null,
          oldAnnualTtc: prevT.annualTtc,
          newAnnualTtc: null,
          deltaHt: -prevT.annualHt,
          summary: `${currP.name} : palier ${prevT.name} retiré de la grille publique (était ${prevT.annualHt} € HT/an).`,
        });
      } else if (prevT && currT && (prevT.annualHt !== currT.annualHt || prevT.annualTtc !== currT.annualTtc)) {
        const deltaHt = Number((currT.annualHt - prevT.annualHt).toFixed(2));
        priceChanges.push({
          platformId: pid,
          platformName: currP.name,
          tierId: tid,
          tierName: currT.name,
          kind: "price_changed",
          oldAnnualHt: prevT.annualHt,
          newAnnualHt: currT.annualHt,
          oldAnnualTtc: prevT.annualTtc,
          newAnnualTtc: currT.annualTtc,
          deltaHt,
          summary: `${currP.name} (${currT.name}) : ${prevT.annualHt} € HT → ${currT.annualHt} € HT/an (${deltaHt > 0 ? "+" : ""}${deltaHt} €).`,
        });
      }
    }
  }

  return { priceChanges, statusChanges };
}

/**
 * Strict JSON reader: returns fallback ONLY when file does not exist.
 * Throws immediately on read error or malformed JSON so corrupted archives are NEVER wiped out.
 */
export function readJsonStrict(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(raw);
  if (parsed === null || typeof parsed !== "object") {
    throw new Error(`Invalid JSON root object in ${filePath}`);
  }
  return parsed;
}

export function runGenerator(now = new Date(), options = {}) {
  const snapshotsFile = options.snapshotsFile ?? SNAPSHOTS_FILE;
  const bulletinsFile = options.bulletinsFile ?? BULLETINS_FILE;
  const changedUrlsFile = options.changedUrlsFile ?? CHANGED_URLS_FILE;
  const platforms = options.platforms ?? PLATFORMS;

  fs.mkdirSync(path.dirname(snapshotsFile), { recursive: true });
  fs.mkdirSync(path.dirname(bulletinsFile), { recursive: true });
  fs.mkdirSync(path.dirname(changedUrlsFile), { recursive: true });

  const isoWeek = getIsoWeek(now);
  const todayIso = toIsoDate(now);
  const daysUntil2027 = getDaysUntil2027(now);
  const penaltySched = getPenaltyScheduleForDate(now);

  const paCount = platforms.filter((p) => p.paStatus === "PA_IMMATRICULEE").length;
  const scCount = platforms.length - paCount;
  const freePaCount = platforms.filter((p) => p.paStatus === "PA_IMMATRICULEE" && p.freeTierAvailable).length;
  const totalTiers = platforms.reduce((sum, p) => sum + p.tiers.length, 0);

  const history = readJsonStrict(snapshotsFile, { snapshots: [] });
  const bulletinsStore = readJsonStrict(bulletinsFile, { bulletins: [] });
  if (!Array.isArray(history.snapshots)) {
    throw new Error(`Invalid snapshots array in ${snapshotsFile}`);
  }
  if (!Array.isArray(bulletinsStore.bulletins)) {
    throw new Error(`Invalid bulletins array in ${bulletinsFile}`);
  }

  const currentSnapshot = {
    isoWeek,
    date: todayIso,
    daysUntil2027,
    lastVerified: SITE.lastVerified,
    paCount,
    scCount,
    freePaCount,
    totalTiers,
    platforms: buildPlatformSnapshot(platforms),
  };

  // CRITICAL IDEMPOTENCY FIX: Always compare against the latest snapshot from a STRICTLY PRIOR ISO week,
  // never against the same week's already-written snapshot (so two identical runs in the same week are byte-identical!).
  const priorSnapshots = history.snapshots.filter((s) => s.isoWeek !== isoWeek);
  const baselineSnapshot = priorSnapshots.length > 0 ? priorSnapshots[priorSnapshots.length - 1] : null;
  const { priceChanges, statusChanges } = diffSnapshots(baselineSnapshot, currentSnapshot);
  const hasRealDelta = priceChanges.length > 0 || statusChanges.length > 0;

  // Update snapshots log cleanly (replace same week in place, append new week, cap to 26 snapshots)
  const existingSnapIdx = history.snapshots.findIndex((s) => s.isoWeek === isoWeek);
  if (existingSnapIdx >= 0) {
    history.snapshots[existingSnapIdx] = currentSnapshot;
  } else {
    history.snapshots.push(currentSnapshot);
    if (history.snapshots.length > 26) {
      history.snapshots = history.snapshots.slice(-26);
    }
  }

  // Anti-Scaled-Content-Abuse Architecture:
  // 1. Always maintain ONE canonical evergreen living barometer URL (`/analyses/barometre-tarifs-pa-facturx/`)
  //    updated cleanly every Monday with fresh countdown, verified tables & diff status.
  // 2. Archive a separate dated edition (`/analyses/bulletin-hebdo-YYYY-Www/`) ONLY when `hasRealDelta === true`
  //    (real tariff or DGFiP status change), capped at MAX_ARCHIVED_BULLETINS.
  const existingBulletins = bulletinsStore.bulletins;
  const prevLive = existingBulletins.find((b) => b.slug === LIVE_BAROMETER_SLUG) ?? null;
  const archives = existingBulletins.filter((b) => b.slug !== LIVE_BAROMETER_SLUG);

  const bulletinPayload = {
    isoWeek,
    dateModified: todayIso,
    daysUntil2027,
    lastVerified: SITE.lastVerified,
    paCount,
    scCount,
    freePaCount,
    totalTiers,
    emissionPenaltyEur: penaltySched.emissionPerInvoice,
    eReportingPenaltyEur: penaltySched.eReportingPerTransmission,
    hasRealDelta,
    priceChanges,
    statusChanges,
    movementSummary: hasRealDelta
      ? `${priceChanges.length} variation(s) tarifaire(s) et ${statusChanges.length} mise(s) à jour de statut DGFiP relevée(s) sur les ${platforms.length} solutions.`
      : `Grilles publiques stables sur les ${platforms.length} solutions vérifiées (${paCount} PA immatriculées DGFiP, dont ${freePaCount} à 0 €/an) ; échéance émission PME/TPE dans J-${daysUntil2027}.`,
  };

  const liveRecord = {
    slug: LIVE_BAROMETER_SLUG,
    datePublished: prevLive?.datePublished ?? todayIso,
    ...bulletinPayload,
  };

  const changedUrls = new Set([
    `${SITE.url}/analyses/`,
    `${SITE.url}/analyses/${LIVE_BAROMETER_SLUG}/`,
    `${SITE.url}/feed.xml`,
    `${SITE.url}/sitemap.xml`,
  ]);

  let nextArchives = [...archives];
  if (hasRealDelta) {
    const datedSlug = `bulletin-hebdo-${isoWeek.toLowerCase()}`;
    const existingArchiveIdx = nextArchives.findIndex((b) => b.slug === datedSlug);
    const datedRecord = {
      slug: datedSlug,
      datePublished: existingArchiveIdx >= 0 ? nextArchives[existingArchiveIdx].datePublished : todayIso,
      ...bulletinPayload,
    };
    if (existingArchiveIdx >= 0) {
      nextArchives[existingArchiveIdx] = datedRecord;
    } else {
      nextArchives = [datedRecord, ...nextArchives].slice(0, MAX_ARCHIVED_BULLETINS);
    }
    changedUrls.add(`${SITE.url}/analyses/${datedSlug}/`);
  }

  const updatedBulletins = [liveRecord, ...nextArchives];

  const nextSnapshotsStr = JSON.stringify(history, null, 2) + "\n";
  const nextBulletinsStr = JSON.stringify({ bulletins: updatedBulletins }, null, 2) + "\n";

  const prevSnapshotsStr = fs.existsSync(snapshotsFile) ? fs.readFileSync(snapshotsFile, "utf-8") : "";
  const prevBulletinsStr = fs.existsSync(bulletinsFile) ? fs.readFileSync(bulletinsFile, "utf-8") : "";
  const didChange = prevSnapshotsStr !== nextSnapshotsStr || prevBulletinsStr !== nextBulletinsStr;

  fs.writeFileSync(snapshotsFile, nextSnapshotsStr, "utf-8");
  fs.writeFileSync(bulletinsFile, nextBulletinsStr, "utf-8");
  fs.writeFileSync(
    changedUrlsFile,
    JSON.stringify(
      {
        generatedAt: todayIso,
        isoWeek,
        hasRealDelta,
        urls: Array.from(changedUrls),
      },
      null,
      2
    ) + "\n",
    "utf-8"
  );

  return {
    didChange,
    isoWeek,
    targetSlug: LIVE_BAROMETER_SLUG,
    daysUntil2027,
    hasRealDelta,
    priceChangesCount: priceChanges.length,
    statusChangesCount: statusChanges.length,
    changedUrls: Array.from(changedUrls),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]).endsWith("generate-weekly-bulletin.mjs")) {
  const res = runGenerator();
  console.log(JSON.stringify(res, null, 2));
}
