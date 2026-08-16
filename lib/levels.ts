import type { TranslationKey } from "./i18n";

/**
 * XP needed to *reach* a level: 50 · L · (L−1).
 * L1=0, L2=100, L5=1000, L10=4500, L20=19000 — at ~80 XP/day that's roughly
 * a fortnight to level 5 and two months to level 10.
 */
export function xpForLevel(level: number): number {
  return 50 * level * (level - 1);
}

/** Inverse of xpForLevel, solved for L. */
export function levelFromXp(xp: number): number {
  if (xp <= 0) return 1;
  return Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * xp) / 50)) / 2));
}

export interface LevelProgress {
  level: number;
  /** XP earned since reaching this level. */
  into: number;
  /** XP this level spans in total. */
  span: number;
  /** XP still needed for the next level. */
  remaining: number;
  /** 0-100, for the progress bar. */
  pct: number;
}

export function levelProgress(xp: number): LevelProgress {
  const level = levelFromXp(xp);
  const start = xpForLevel(level);
  const span = xpForLevel(level + 1) - start;
  const into = Math.max(0, xp - start);
  return {
    level,
    into,
    span,
    remaining: Math.max(0, span - into),
    pct: span > 0 ? Math.min(100, Math.round((into / span) * 100)) : 0,
  };
}

const TIERS: { min: number; key: TranslationKey; tone: string }[] = [
  { min: 50, key: "tier.legend", tone: "tier-legend" },
  { min: 35, key: "tier.elite", tone: "tier-elite" },
  { min: 20, key: "tier.relentless", tone: "tier-relentless" },
  { min: 10, key: "tier.committed", tone: "tier-committed" },
  { min: 5, key: "tier.steady", tone: "tier-steady" },
  { min: 1, key: "tier.beginner", tone: "tier-beginner" },
];

/** A name for the band a level sits in, so the number means something. */
export function tierForLevel(level: number): { key: TranslationKey; tone: string } {
  return TIERS.find((t) => level >= t.min) ?? TIERS[TIERS.length - 1];
}
