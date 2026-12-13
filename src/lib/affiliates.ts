import affiliatesData from "../../config/affiliates.json" with { type: "json" };

export interface PartnerLinkInfo {
  id: string;
  name: string;
  href: string;
  rel: string;
  isAffiliate: boolean;
  programStatus: string;
  network: string;
  signupUrl: string;
  commissionInfo: string;
  restrictions: string;
}

type PartnerConfig = (typeof affiliatesData.partners)[keyof typeof affiliatesData.partners];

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

export function getPartnerLink(platformId: string, placement = "simulator"): PartnerLinkInfo {
  const partners = affiliatesData.partners as Record<string, PartnerConfig>;
  const entry = partners[platformId];
  if (!entry) {
    throw new Error(`Unknown affiliate partner id: ${platformId}`);
  }
  validatePartnerConfig(platformId, entry);

  const isAffiliate = Boolean(entry.active_affiliate && entry.tracking_url);
  const baseUrl = isAffiliate ? (entry.tracking_url as string) : entry.destination_url;
  const url = new URL(baseUrl);

  // Append clean attribution UTMs on non-tracking direct links only
  if (!isAffiliate) {
    const defaults = affiliatesData.meta.utm_defaults;
    url.searchParams.set("utm_source", defaults.utm_source);
    url.searchParams.set("utm_medium", defaults.utm_medium);
    url.searchParams.set("utm_campaign", defaults.utm_campaign);
    url.searchParams.set("utm_content", placement);
  }

  return {
    id: platformId,
    name: entry.name,
    href: url.toString(),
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
