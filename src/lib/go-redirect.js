const BOT_UA_RE = /bot|crawl|spider|slurp|bingpreview|headlesschrome|playwright|puppeteer|lighthouse|curl|wget|python-requests|httpx|aiohttp|go-http-client|facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|whatsapp|telegrambot|uptimerobot|ahrefs|semrush|mj12|bytespider/i;

export function isBotOrQaRequest(request, urlObj) {
  if (!request) return false;
  const method = String(request.method || "GET").toUpperCase();
  if (method === "HEAD") return true;
  if (urlObj?.searchParams?.get("qa") === "1") return true;
  const ua = request.headers?.get?.("user-agent") || "";
  if (!ua) return false;
  return BOT_UA_RE.test(ua);
}

function sanitizeToken(raw, fallback = "") {
  if (!raw || typeof raw !== "string") return fallback;
  const cleaned = raw.trim().replace(/[^a-z0-9_-]/gi, "").slice(0, 48);
  return cleaned || fallback;
}

function isHostAllowed(hostname, allowedHosts) {
  const lower = hostname.toLowerCase();
  return allowedHosts.some((h) => {
    const allowed = String(h).toLowerCase();
    return lower === allowed || lower.endsWith("." + allowed);
  });
}

function buildTargetUrl(affiliatesData, entry, placement, forceOrganic = false) {
  const isAffiliate = !forceOrganic && Boolean(entry.active_affiliate && entry.tracking_url);
  const baseUrl = isAffiliate ? entry.tracking_url : entry.destination_url;
  const url = new URL(baseUrl);

  if (url.protocol !== "https:" || !isHostAllowed(url.hostname, entry.allowed_hosts)) {
    throw new Error("Blocked unverified destination host");
  }

  const defaults = affiliatesData.meta.utm_defaults;

  if (!isAffiliate) {
    url.searchParams.set("utm_source", defaults.utm_source);
    url.searchParams.set("utm_medium", defaults.utm_medium);
    url.searchParams.set("utm_campaign", defaults.utm_campaign);
    url.searchParams.set("utm_content", placement);
    return { target: url.toString(), isAffiliate };
  }

  const isAffilae =
    url.hostname === "affilae.com" || url.hostname.endsWith(".affilae.com");
  const lpRaw = url.searchParams.get("lp");
  if (isAffilae && lpRaw) {
    try {
      const lpUrl = new URL(lpRaw);
      if (lpUrl.protocol === "https:" && isHostAllowed(lpUrl.hostname, entry.allowed_hosts)) {
        const src = lpUrl.searchParams.get("utm_source") || "";
        if (!src || /[^\x20-\x7E]/.test(src)) {
          lpUrl.searchParams.set("utm_source", defaults.utm_source);
        }
        lpUrl.searchParams.set("utm_content", placement);
        url.searchParams.set("lp", lpUrl.toString());
        return { target: url.toString(), isAffiliate };
      }
    } catch {
      // Keep verified Affilae URL untouched if lp is malformed
    }
  }

  url.searchParams.set("utm_content", placement);
  return { target: url.toString(), isAffiliate };
}

/**
 * First-party allowlisted 302 outbound click redirect & 0-PII Cloudflare Analytics Engine counter.
 * Keeps strict CSP (script-src 'self'; connect-src 'self') 100% intact with zero cookies and zero PII.
 */
export function handlePartnerRedirect(context, affiliatesData) {
  const partnerId = sanitizeToken(context.params?.partner, "");
  const partners = affiliatesData.partners;

  if (!partnerId || !Object.prototype.hasOwnProperty.call(partners, partnerId)) {
    return new Response("Unknown partner", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const entry = partners[partnerId];
  const reqUrl = new URL(context.request.url);
  const rawPlacement = sanitizeToken(reqUrl.searchParams.get("p"), "simulator");
  const status = sanitizeToken(reqUrl.searchParams.get("s"), "unknown");
  const sector = sanitizeToken(reqUrl.searchParams.get("m"), "unknown");
  const embedRef = sanitizeToken(reqUrl.searchParams.get("ref"), "");
  const effectivePlacement = embedRef ? `embed-${embedRef}` : rawPlacement;
  const botOrQa = isBotOrQaRequest(context.request, reqUrl);

  let resolved;
  try {
    resolved = buildTargetUrl(affiliatesData, entry, effectivePlacement, botOrQa);
  } catch {
    return new Response("Invalid partner configuration", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  // Zero-PII click telemetry via Cloudflare Workers Analytics Engine (optional binding CLICK_METRICS)
  if (!botOrQa) {
    try {
      if (
        context.env &&
        context.env.CLICK_METRICS &&
        typeof context.env.CLICK_METRICS.writeDataPoint === "function"
      ) {
        context.env.CLICK_METRICS.writeDataPoint({
          blobs: [
            partnerId,
            effectivePlacement,
            status,
            sector,
            embedRef || "direct",
            resolved.isAffiliate ? "affiliate" : "organic",
          ],
          doubles: [1],
          indexes: [partnerId],
        });
      }
    } catch {
      // Telemetry failure must never block user redirect
    }
  }

  const headers = {
    Location: resolved.target,
    "Cache-Control": "no-store, max-age=0",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (botOrQa) {
    headers["X-Click-Filtered"] = "bot-or-qa";
  }

  return new Response(null, {
    status: 302,
    headers,
  });
}
