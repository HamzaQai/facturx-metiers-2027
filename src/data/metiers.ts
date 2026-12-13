import { METIERS_PART1, type MetierProfile } from "./metiers-part1.ts";
import { METIERS_PART2 } from "./metiers-part2.ts";

export type { MetierProfile };

export const METIERS: MetierProfile[] = [...METIERS_PART1, ...METIERS_PART2];

export const METIER_MAP: Record<string, MetierProfile> = Object.fromEntries(
  METIERS.map((m) => [m.slug, m])
);
