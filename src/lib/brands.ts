import type { SectorId } from "../data/platforms.ts";

export interface BrandVisual {
  initials: string;
  bg: string;
  fg: string;
  border: string;
}

/**
 * Restrained institutional brand monograms (Stripe/Linear/Wise aesthetic).
 * Zero external logo hotlinking, zero trademark misuse, high contrast on pure white.
 */
export const PLATFORM_MONOGRAMS: Record<string, BrandVisual> = {
  tiime: { initials: "Ti", bg: "#EFF6FF", fg: "#1D4ED8", border: "#BFDBFE" },
  indy: { initials: "In", bg: "#ECFDF5", fg: "#047857", border: "#A7F3D0" },
  qonto: { initials: "Qo", bg: "#F1F5F9", fg: "#0F172A", border: "#CBD5E1" },
  shine: { initials: "Sh", bg: "#FEF3C7", fg: "#92400E", border: "#FDE68A" },
  pennylane: { initials: "Pe", bg: "#ECFDF5", fg: "#065F46", border: "#A7F3D0" },
  abby: { initials: "Ab", bg: "#EEF2FF", fg: "#3730A3", border: "#C7D2FE" },
  axonaut: { initials: "Ax", bg: "#FEF2F2", fg: "#991B1B", border: "#FECACA" },
  freebe: { initials: "Fr", bg: "#F0FDFA", fg: "#115E59", border: "#99F6E4" },
  henrri: { initials: "He", bg: "#F8FAFC", fg: "#334155", border: "#CBD5E1" },
};

export function getBrandVisual(platformId: string): BrandVisual {
  return (
    PLATFORM_MONOGRAMS[platformId] ?? {
      initials: platformId.slice(0, 2).toUpperCase(),
      bg: "#F8FAFC",
      fg: "#0F172A",
      border: "#E2E8F0",
    }
  );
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
