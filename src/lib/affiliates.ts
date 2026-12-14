import affiliatesData from "../../config/affiliates.json" with { type: "json" };

export interface PartnerLinkInfo {
  id: string;
  name: string;
  /** Resolved HTTPS destination/affiliate URL (with utm_content propagated even on active affiliates) */
  href: string;
  /** First-party allowlisted Cloudflare Pages Function 302 redirect path (/go/:partner?p=...) */
  goHref: string;
  rel: string;
  isAffiliate: boolean;
  programStatus: string;
  network: string;
  signupUrl: string;
  commissionInfo: string;
  restrictions: string;
}

export interface GoHrefOptions {
  status?: string;
  sector?: string;
  embedRef?: string;
}

type PartnerConfig = (typeof affiliatesData.partners)[keyof typeof affiliatesData.partners];

export function sanitizeSlugToken(raw: string | undefined | null, fallback = "simulator"): string {
  if (!raw) return fallback;
  const cleaned = raw.trim().replace(/[^a-z0-9_-]/gi, "").slice(0, 48);
  return cleaned || fallback;
}

export function validatePartnerConfig(id: string, entry: PartnerConfig): void {
  if (entry.active_affiliate && !entry.tracking_url) {
    throw new Error(
      `Invalid affiliates.json config for "${id}": active_affiliate is true but tracking_url is null.`
    );
  }
  if (!entry.active_affiliate && entry.tracking_url) {
    throw new Error(
      `Invalid affiliates.json config for "${id}": tracking_url is set while active_affiliate is false.`
    );
  }

  const urlsToCheck = [entry.destination_url, ...(entry.tracking_url ? [entry.tracking_url] : [])];
  for (const rawUrl of urlsToCheck) {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") {
      throw new Error(`Invalid URL protocol for "${id}": ${rawUrl} must use https://`);
    }
    const allowed = entry.allowed_hosts as readonly string[];
    const hostAllowed = allowed.some(
      (h) => parsed.hostname === h || parsed.hostname.endsWith(`.${h}`)
    );
    if (!hostAllowed) {
      throw new Error(
        `Untrusted host "${parsed.hostname}" for "${id}" (allowed: ${allowed.join(", ")})`
      );
    }
  }
}

/**
 * Propagates utm_content=<placement> cleanly on BOTH non-affiliated links AND active affiliate links:
 * - Affilae (lb.affilae.com / *.affilae.com with lp=...): injects clean ASCII utm_source + utm_content INSIDE encoded lp=
 * - Axonaut (direct affiliate param) & Freebe (Rewardful ?via=...): preserves affiliate params + adds utm_content
 * - Non-affiliated direct links: appends full utm_defaults + utm_content
 */
export function appendAttributionToUrl(
  rawUrl: string,
  placement: string,
  isAffiliate: boolean
): string {
  const safePlacement = sanitizeSlugToken(placement, "simulator");
  const url = new URL(rawUrl);
  const defaults = affiliatesData.meta.utm_defaults;

  if (!isAffiliate) {
    url.searchParams.set("utm_source", defaults.utm_source);
    url.searchParams.set("utm_medium", defaults.utm_medium);
    url.searchParams.set("utm_campaign", defaults.utm_campaign);
    url.searchParams.set("utm_content", safePlacement);
    return url.toString();
  }

  // Affilae redirect link with encoded landing page (?lp=https://...)
  const isAffilae =
    url.hostname === "affilae.com" || url.hostname.endsWith(".affilae.com");
  const lpRaw = url.searchParams.get("lp");
  if (isAffilae && lpRaw) {
    try {
      const lpUrl = new URL(lpRaw);
      if (lpUrl.protocol === "https:") {
        const currentSource = lpUrl.searchParams.get("utm_source") ?? "";
        if (!currentSource || /[^\x20-\x7E]/.test(currentSource)) {
          lpUrl.searchParams.set("utm_source", defaults.utm_source);
        }
        lpUrl.searchParams.set("utm_content", safePlacement);
        url.searchParams.set("lp", lpUrl.toString());
        return url.toString();
      }
    } catch {
      // Keep original tracking URL if lp is malformed
    }
  }

  // Direct / Rewardful (?via=...) / Axonaut / PartnerStack tracking URLs:
  // Preserve every existing affiliate parameter untouched and add utm_content
  url.searchParams.set("utm_content", safePlacement);
  return url.toString();
}

export function buildGoHref(
  platformId: string,
  placement = "simulator",
  opts: GoHrefOptions = {}
): string {
  const safeId = sanitizeSlugToken(platformId, "");
  const params = new URLSearchParams();
  params.set("p", sanitizeSlugToken(placement, "simulator"));
  if (opts.status) params.set("s", sanitizeSlugToken(opts.status, ""));
  if (opts.sector) params.set("m", sanitizeSlugToken(opts.sector, ""));
  if (opts.embedRef) params.set("ref", sanitizeSlugToken(opts.embedRef, ""));
  return `/go/${safeId}?${params.toString()}`;
}

export function getPartnerLink(
  platformId: string,
  placement = "simulator",
  opts: GoHrefOptions = {}
): PartnerLinkInfo {
  const partners = affiliatesData.partners as Record<string, PartnerConfig>;
  const entry = partners[platformId];
  if (!entry) {
    throw new Error(`Unknown affiliate partner id: ${platformId}`);
  }
  validatePartnerConfig(platformId, entry);

  const isAffiliate = Boolean(entry.active_affiliate && entry.tracking_url);
  const baseUrl = isAffiliate ? (entry.tracking_url as string) : entry.destination_url;
  const effectivePlacement = opts.embedRef
    ? `embed-${sanitizeSlugToken(opts.embedRef, "partner")}`
    : sanitizeSlugToken(placement, "simulator");
  const resolvedHref = appendAttributionToUrl(baseUrl, effectivePlacement, isAffiliate);

  return {
    id: platformId,
    name: entry.name,
    href: resolvedHref,
    goHref: buildGoHref(platformId, placement, opts),
    rel: isAffiliate ? "sponsored noopener noreferrer" : "noopener noreferrer",
    isAffiliate,
    programStatus: entry.program_status,
    network: entry.network,
    signupUrl: entry.signup_url,
    commissionInfo: entry.commission_info,
    restrictions: entry.restrictions,
  };
}

export function getAllAffiliateMeta() {
  return affiliatesData;
}
