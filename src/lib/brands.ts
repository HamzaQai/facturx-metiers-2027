import type { SectorId } from "../data/platforms.ts";

export interface BrandVisual {
  id: string;
  initials: string;
  /** Primary authentic brand accent color (used for SVG strokes, data-viz lines, and highlights) */
  accent: string;
  bg: string;
  fg: string;
  border: string;
  /** Pure static inner SVG vector geometry for a 36x36 viewBox brand emblem */
  markInnerSvg: string;
}

/**
 * Authentic bespoke vector Brand Marks for each of the 9 French Factur-X platforms.
 * 100% self-hosted static SVG (zero external hotlinks, crisp on Retina, zero generic 2-letter boxes).
 */
export const PLATFORM_BRANDS: Record<string, BrandVisual> = {
  tiime: {
    id: "tiime",
    initials: "Ti",
    accent: "#2563EB",
    bg: "#2563EB",
    fg: "#FFFFFF",
    border: "#1D4ED8",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#2563EB"/>' +
      '<path d="M9.5 13H26.5" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M18 13V25.5" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="25" cy="23.5" r="2.75" fill="#93C5FD"/>',
  },
  indy: {
    id: "indy",
    initials: "In",
    accent: "#0D9488",
    bg: "#0F766E",
    fg: "#FFFFFF",
    border: "#0D9488",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#0F766E"/>' +
      '<path d="M11 24.5L16.5 11.5H20.5L15 24.5H11Z" fill="#FFFFFF"/>' +
      '<path d="M19.5 24.5L23.2 15.5H26.5L22.8 24.5H19.5Z" fill="#5EEAD4"/>' +
      '<circle cx="24.8" cy="11.5" r="2.1" fill="#5EEAD4"/>',
  },
  qonto: {
    id: "qonto",
    initials: "Qo",
    accent: "#0F172A",
    bg: "#0B0F19",
    fg: "#FFFFFF",
    border: "#1E293B",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#0B0F19"/>' +
      '<circle cx="17.5" cy="17.5" r="7.2" stroke="#FFFFFF" stroke-width="2.6" fill="none"/>' +
      '<path d="M22.2 22.2L26.5 26.5" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="17.5" cy="17.5" r="2.3" fill="#94A3B8"/>',
  },
  shine: {
    id: "shine",
    initials: "Sh",
    accent: "#D97706",
    bg: "#FFFBEB",
    fg: "#B45309",
    border: "#FCD34D",
    markInnerSvg:
      '<rect x="0.75" y="0.75" width="34.5" height="34.5" rx="8.5" fill="#FFFBEB" stroke="#F59E0B" stroke-width="1.5"/>' +
      '<circle cx="18" cy="18" r="4.5" fill="#F59E0B"/>' +
      '<path d="M18 8.5V11.2M18 24.8V27.5M8.5 18H11.2M24.8 18H27.5M11.3 11.3L13.2 13.2M22.8 22.8L24.7 24.7M24.7 11.3L22.8 13.2M13.2 22.8L11.3 24.7" stroke="#D97706" stroke-width="2.1" stroke-linecap="round"/>',
  },
  pennylane: {
    id: "pennylane",
    initials: "Pe",
    accent: "#047857",
    bg: "#064E3B",
    fg: "#FFFFFF",
    border: "#065F46",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#064E3B"/>' +
      '<path d="M12.5 25V11H19.2C22.4 11 24.5 12.8 24.5 15.6C24.5 18.4 22.4 20.2 19.2 20.2H15.8" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M16 24.8H24.5" stroke="#34D399" stroke-width="2.6" stroke-linecap="round"/>',
  },
  abby: {
    id: "abby",
    initials: "Ab",
    accent: "#4F46E5",
    bg: "#4F46E5",
    fg: "#FFFFFF",
    border: "#4338CA",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#4F46E5"/>' +
      '<path d="M11 25L17.4 10.8C17.65 10.25 18.35 10.25 18.6 10.8L25 25" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M14.2 20.2L17.2 22.6L22.4 16.8" stroke="#A5B4FC" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  axonaut: {
    id: "axonaut",
    initials: "Ax",
    accent: "#DC2626",
    bg: "#DC2626",
    fg: "#FFFFFF",
    border: "#B91C1C",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#DC2626"/>' +
      '<path d="M11 24.5L18 10.5L25 24.5" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M14 20.5H22" stroke="#FCA5A5" stroke-width="2.5" stroke-linecap="round"/>',
  },
  freebe: {
    id: "freebe",
    initials: "Fr",
    accent: "#0E7490",
    bg: "#0E7490",
    fg: "#FFFFFF",
    border: "#155E75",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#0E7490"/>' +
      '<polygon points="18,9 25.8,13.5 25.8,22.5 18,27 10.2,22.5 10.2,13.5" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linejoin="round"/>' +
      '<path d="M15.2 15.2H21.2M15.2 15.2V22M15.2 18.6H19.8" stroke="#67E8F9" stroke-width="2.2" stroke-linecap="round"/>',
  },
  henrri: {
    id: "henrri",
    initials: "He",
    accent: "#1E3A8A",
    bg: "#1E3A8A",
    fg: "#FFFFFF",
    border: "#1E40AF",
    markInnerSvg:
      '<rect width="36" height="36" rx="9" fill="#1E3A8A"/>' +
      '<path d="M12.5 11V25M23.5 11V25M12.5 18H23.5" stroke="#FFFFFF" stroke-width="2.7" stroke-linecap="round"/>' +
      '<circle cx="18" cy="18" r="2.2" fill="#93C5FD"/>',
  },
};

// Backwards-compatible alias
export const PLATFORM_MONOGRAMS = PLATFORM_BRANDS;

export function getBrandVisual(platformId: string): BrandVisual {
  return (
    PLATFORM_BRANDS[platformId] ?? {
      id: platformId,
      initials: platformId.slice(0, 2).toUpperCase(),
      accent: "#334155",
      bg: "#334155",
      fg: "#FFFFFF",
      border: "#1E293B",
      markInnerSvg:
        '<rect width="36" height="36" rx="9" fill="#334155"/><circle cx="18" cy="18" r="5" fill="#FFFFFF"/>',
    }
  );
}

/** Returns a complete crisp inline SVG brand mark string (safe, 100% static controlled markup) */
export function renderBrandMarkSvg(platformId: string, size = 34): string {
  const b = getBrandVisual(platformId);
  return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="shrink-0">${b.markInnerSvg}</svg>`;
}

/** Crisp 16x16 stroke SVG inner paths (1.75px stroke, Linear style — zero emoji) */
export const SECTOR_ICON_PATHS: Record<SectorId, string> = {
  btp: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  it_freelance: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  ecommerce: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  sante_liberal: '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>',
  agence_services: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  commerce_resto: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>',
  immo_lmnp: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  archi_inge: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
};
